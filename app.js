/**
 * CommandForge - Application Logic
 * ---------------------------------
 * Handles: view navigation, theme toggle, CLI builder (search/filter/render/customize/copy),
 * and Live Regex Workbench (presets, highlighting, match extraction).
 */
(function () {
  'use strict';

  // -------------------- Utilities --------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function debounce(fn, delay) {
    var t = null;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, delay);
    };
  }

  function $(id) {
    return document.getElementById(id);
  }

  // -------------------- State --------------------
  var state = {
    activeView: 'cli',
    activeCategory: 'All',
    searchQuery: '',
    selectedCommandId: null,
    paramValues: {},
    flagValues: {},
    syntheticCommands: []
  };

  // Stop words for natural-language intent search
  var STOP_WORDS = {
    'i': 1, 'want': 1, 'to': 1, 'a': 1, 'an': 1, 'the': 1, 'how': 1,
    'do': 1, 'can': 1, 'in': 1, 'on': 1, 'for': 1, 'my': 1, 'me': 1,
    'is': 1, 'it': 1, 'of': 1, 'and': 1, 'or': 1, 'with': 1, 'please': 1,
    'show': 1, 'what': 1, 'which': 1, 'that': 1, 'this': 1, 'from': 1
  };

  // -------------------- DOM Refs --------------------
  var navCli = $('nav-cli');
  var navRegex = $('nav-regex');
  var viewCli = $('view-cli');
  var viewRegex = $('view-regex');
  var themeToggle = $('theme-toggle');
  var themeIcon = $('theme-icon');
  var themeLabel = $('theme-label');

  // CLI refs
  var searchInput = $('search-input');
  var searchClear = $('search-clear');
  var categoryFilters = $('category-filters');
  var commandListEl = $('command-list');
  var resultsCount = $('results-count');
  var commandCountPill = $('command-count-pill');

  var builderEmpty = $('builder-empty');
  var builderContent = $('builder-content');
  var builderCategory = $('builder-category');
  var builderTitle = $('builder-title');
  var builderDesc = $('builder-desc');
  var warningBanner = $('warning-banner');
  var warningText = $('warning-text');
  var paramsForm = $('params-form');
  var noParamsNote = $('no-params-note');
  var flagsList = $('flags-list');
  var noFlagsNote = $('no-flags-note');
  var commandOutput = $('command-output');
  var copyBtn = $('copy-btn');
  var copyText = $('copy-text');
  var flagBreakdown = $('flag-breakdown');
  var noBreakdownNote = $('no-breakdown-note');

  // Regex refs
  var regexPattern = $('regex-pattern');
  var regexFlags = $('regex-flags');
  var regexError = $('regex-error');
  var regexTestString = $('regex-test-string');
  var regexPreview = $('regex-preview');
  var matchCount = $('match-count');
  var matchTags = $('match-tags');
  var matchesSummary = $('matches-summary');
  var presetButtons = $('preset-buttons');
  var regexClearBtn = $('regex-clear-btn');

  // -------------------- Theme --------------------
  function applyTheme(theme) {
    var isLight = theme === 'light';
    document.body.classList.toggle('light', isLight);
    themeIcon.textContent = isLight ? '☾' : '☀';
    themeLabel.textContent = isLight ? 'Dark' : 'Light';
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('commandforge-theme'); } catch (e) { saved = null; }
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    } else {
      applyTheme('dark');
    }
  }

  function toggleTheme() {
    var next = document.body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('commandforge-theme', next); } catch (e) { /* ignore */ }
  }

  // -------------------- Navigation --------------------
  function switchView(viewName) {
    state.activeView = viewName;
    var isCli = viewName === 'cli';

    navCli.classList.toggle('active', isCli);
    navRegex.classList.toggle('active', !isCli);
    navCli.setAttribute('aria-selected', isCli ? 'true' : 'false');
    navRegex.setAttribute('aria-selected', !isCli ? 'true' : 'false');

    viewCli.classList.toggle('active', isCli);
    viewRegex.classList.toggle('active', !isCli);
  }

  // -------------------- CLI: Search & Filter --------------------
  function normalize(str) {
    return String(str || '').toLowerCase();
  }

  function tokenizeQuery(query) {
    var raw = normalize(query).trim();
    if (!raw) return [];
    var parts = raw.split(/[^a-z0-9_>-]+/g).filter(Boolean);
    var filtered = parts.filter(function (p) { return !STOP_WORDS[p]; });
    // If stop-word filtering removed everything (e.g. "do"), fall back to raw parts
    return filtered.length > 0 ? filtered : parts;
  }

  function commandMatchesQuery(cmd, tokens, rawQuery) {
    if (!tokens.length) return true;
    var haystack = [
      cmd.title || '',
      cmd.description || '',
      cmd.template || '',
      cmd.category || '',
      (cmd.tags || []).join(' '),
      (cmd.params || []).map(function (p) { return p.label + ' ' + p.key; }).join(' ')
    ].join(' ').toLowerCase();

    // Direct phrase match bonus: if the full raw query appears in tags/title/desc
    var phraseHay = ((cmd.title || '') + ' ' + (cmd.description || '') + ' ' + (cmd.tags || []).join(' ')).toLowerCase();
    if (rawQuery && phraseHay.indexOf(rawQuery) !== -1) return true;

    // All tokens must be present somewhere in the haystack
    for (var i = 0; i < tokens.length; i++) {
      if (haystack.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  // -------------------- Smart Natural-Language Synthesizer --------------------
  function synthesizeDynamicCommands(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) return [];
    var lower = q.toLowerCase();
    var out = [];
    var seen = {};

    function push(cmd) {
      if (seen[cmd.id]) return;
      // Avoid duplicating an existing DB command with identical template
      for (var i = 0; i < COMMANDS_DB.length; i++) {
        if (COMMANDS_DB[i].template === cmd.template && COMMANDS_DB[i].title === cmd.title) return;
      }
      seen[cmd.id] = true;
      out.push(cmd);
    }

    function extractFile() {
      var m = q.match(/(?:^|\s)([A-Za-z0-9_\-./\\]+\.[A-Za-z0-9]{1,10})\b/);
      return m ? m[1] : null;
    }
    function extractFolder() {
      // explicit path or "folder <name>" / "directory <name>"
      var m = q.match(/(?:folder|dir|directory)\s+(?:named\s+|called\s+)?([A-Za-z0-9_\-./\\]+)/i);
      if (m) return m[1];
      var p = q.match(/(?:^|\s)(\.{0,2}[\/\\][A-Za-z0-9_\-./\\]+|[A-Za-z0-9_\-]+[\/\\][A-Za-z0-9_\-./\\]+)/);
      if (p) return p[1];
      // simple single token after create/make folder
      var m2 = q.match(/(?:create|make|new)\s+(?:a\s+)?(?:folder|directory)\s+([A-Za-z0-9_\-.]+)/i);
      if (m2) return m2[1];
      return null;
    }
    function extractPort() {
      var m = q.match(/(?:port\s*#?\s*|:)(\d{2,5})\b/i) || q.match(/\b(\d{2,5})\b/);
      if (!m) return null;
      var n = parseInt(m[1], 10);
      if (n < 1 || n > 65535) return null;
      return String(n);
    }
    function extractUrl() {
      var m = q.match(/https?:\/\/[^\s"']+/i);
      return m ? m[0] : null;
    }
    function extractNameToken(fallback) {
      var m = q.match(/(?:called|named)\s+([A-Za-z0-9_\-.]+)/i);
      if (m) return m[1];
      return fallback;
    }

    var file = extractFile();
    var folder = extractFolder();
    var port = extractPort();
    var url = extractUrl();

    var wantsCreate = /\b(create|make|new|add|generate)\b/.test(lower);
    var wantsDelete = /\b(delete|remove|rm|del)\b/.test(lower);
    var wantsFile = /\b(file)\b/.test(lower);
    var wantsFolder = /\b(folder|directory|dir)\b/.test(lower);
    var wantsPort = /\b(port|listening|pid|address already in use)\b/.test(lower);
    var wantsKill = /\b(kill|stop|terminate|free)\b/.test(lower);
    var wantsDownload = /\b(download|fetch|curl|wget)\b/.test(lower);

    if (wantsCreate && wantsFile) {
      var fname = file || extractNameToken('notes.txt');
      if (fname.indexOf('.') === -1) fname = fname + '.txt';
      push({
        id: 'dyn-create-file-' + fname.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase(),
        category: 'Linux',
        title: '[Smart Match] Create file: ' + fname,
        description: 'Dynamically generated from your query to create the exact file you asked for.',
        tags: ['create file', 'make file', 'new file', 'smart match'],
        template: 'touch {{filename}}',
        params: [{ label: 'File name', key: 'filename', default: fname }],
        flags: [],
        warning: ''
      });
    }

    if (wantsCreate && wantsFolder) {
      var dname = folder || extractNameToken('new-folder');
      push({
        id: 'dyn-create-folder-' + dname.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase(),
        category: 'Linux',
        title: '[Smart Match] Create folder: ' + dname,
        description: 'Dynamically generated from your query to create the exact folder you asked for.',
        tags: ['create folder', 'make directory', 'mkdir', 'smart match'],
        template: 'mkdir -p {{path}}',
        params: [{ label: 'Directory path', key: 'path', default: dname }],
        flags: [],
        warning: ''
      });
    }

    if (wantsDelete && wantsFile) {
      var dfname = file || extractNameToken('old.log');
      push({
        id: 'dyn-delete-file-' + dfname.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase(),
        category: 'Linux',
        title: '[Smart Match] Delete file: ' + dfname,
        description: 'Dynamically generated from your query to remove the exact file you named.',
        tags: ['delete file', 'remove file', 'rm', 'smart match'],
        template: 'rm -i {{target}}',
        params: [{ label: 'Target file', key: 'target', default: dfname }],
        flags: [
          { label: 'Force (-f)', flag: '-f', description: 'Ignore nonexistent files and never prompt (overrides -i).', default: false }
        ],
        warning: 'This deletes the file. Double-check the target path before running.'
      });
    }

    if ((wantsPort || wantsKill) && port) {
      push({
        id: 'dyn-check-port-' + port,
        category: 'Networking',
        title: '[Smart Match] Check what is using port ' + port,
        description: 'Dynamically generated to find the process listening on the port you specified.',
        tags: ['port', 'check port', 'find port', 'listening', 'smart match'],
        template: 'ss -tulnp | grep :{{port}}',
        params: [{ label: 'Port', key: 'port', default: port }],
        flags: [],
        warning: ''
      });
      push({
        id: 'dyn-kill-port-' + port,
        category: 'Linux',
        title: '[Smart Match] Kill process on port ' + port,
        description: 'Dynamically generated to free the exact port you specified.',
        tags: ['kill port', 'free port', 'stop port', 'smart match'],
        template: 'fuser -k {{port}}/tcp',
        params: [{ label: 'Port', key: 'port', default: port }],
        flags: [],
        warning: 'This will terminate the process using the port. Make sure it is safe to stop.'
      });
      // For a "check port" query, prefer showing check first (already order). For "kill port", swap order.
      if (wantsKill && !/\b(check|find|what|which|who)\b/.test(lower)) {
        var _chk = out[out.length - 2];
        var _kill = out[out.length - 1];
        if (_chk && _kill && _chk.id.indexOf('dyn-check-port-') === 0) {
          out[out.length - 2] = _kill;
          out[out.length - 1] = _chk;
        }
      }
    }

    if (wantsDownload && url) {
      var urlName = url.split('/').pop().split('?')[0] || 'download';
      push({
        id: 'dyn-download-url-' + urlName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().slice(0, 30),
        category: 'Networking',
        title: '[Smart Match] Download URL',
        description: 'Dynamically generated to download the exact URL you provided.',
        tags: ['download', 'curl', 'wget', 'fetch url', 'smart match'],
        template: 'curl -LO {{url}}',
        params: [{ label: 'URL', key: 'url', default: url }],
        flags: [
          { label: 'Follow redirects (-L)', flag: '-L', description: 'Follow HTTP redirects.', default: true },
          { label: 'Resume (-C -)', flag: '-C -', description: 'Resume a partially downloaded file.', default: false }
        ],
        warning: 'Only download files from sources you trust.'
      });
    }

    // If user typed a bare filename with no intent words, suggest create
    if (!wantsCreate && !wantsDelete && !wantsDownload && !wantsKill && !wantsPort && file && lower.split(/\s+/).length <= 4) {
      push({
        id: 'dyn-touch-file-' + file.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase(),
        category: 'Linux',
        title: '[Smart Match] Create file: ' + file,
        description: 'Dynamically generated from the filename in your query.',
        tags: ['create file', 'touch', 'smart match'],
        template: 'touch {{filename}}',
        params: [{ label: 'File name', key: 'filename', default: file }],
        flags: [],
        warning: ''
      });
    }

    // Filter synthetics by active category too
    return out.filter(function (cmd) {
      return state.activeCategory === 'All' || cmd.category === state.activeCategory;
    }).slice(0, 2);
  }

  function getFilteredCommands() {
    var tokens = tokenizeQuery(state.searchQuery);
    var raw = normalize(state.searchQuery).trim();
    var filtered = COMMANDS_DB.filter(function (cmd) {
      var catOk = state.activeCategory === 'All' || cmd.category === state.activeCategory;
      if (!catOk) return false;
      return commandMatchesQuery(cmd, tokens, raw);
    });
    state.syntheticCommands = synthesizeDynamicCommands(state.searchQuery);
    // Prepend synthetic commands, avoiding duplicates by template+title
    var merged = state.syntheticCommands.slice();
    for (var i = 0; i < filtered.length; i++) {
      var dup = false;
      for (var j = 0; j < merged.length; j++) {
        if (merged[j].template === filtered[i].template && merged[j].title === filtered[i].title) { dup = true; break; }
      }
      if (!dup) merged.push(filtered[i]);
    }
    return merged;
  }

  function highlightTemplate(template) {
    // Escape first, then highlight {{param}}
    var escaped = escapeHtml(template);
    return escaped.replace(/\{\{(\w+)\}\}/g, function (_, key) {
      return '<span class="tpl-param">{{' + escapeHtml(key) + '}}</span>';
    });
  }

  function getCategoryBadgeClass(category) {
    var map = {
      'Git': 'badge-git',
      'Linux': 'badge-linux',
      'Windows': 'badge-windows',
      'Networking': 'badge-networking',
      'Docker': 'badge-docker',
      'SQL': 'badge-sql'
    };
    return map[category] || 'badge-linux';
  }

  function renderCommandList() {
    var items = getFilteredCommands();
    resultsCount.textContent = items.length + (items.length === 1 ? ' result' : ' results');

    if (items.length === 0) {
      commandListEl.innerHTML =
        '<div class="empty-list">' +
          '<div class="empty-icon">?</div>' +
          '<p>No commands match your search.</p>' +
          '<p class="muted-note">Try different keywords like "create file", "undo commit", or "open port".</p>' +
        '</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < items.length; i++) {
      var cmd = items[i];
      var active = cmd.id === state.selectedCommandId ? ' active' : '';
      html += '<button class="command-card' + active + '" data-id="' + escapeHtml(cmd.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">';
      html +=   '<div class="card-top">';
      html +=     '<span class="card-title">' + escapeHtml(cmd.title) + '</span>';
      html +=     '<span class="card-badge ' + getCategoryBadgeClass(cmd.category) + '">' + escapeHtml(cmd.category) + '</span>';
      html +=   '</div>';
      html +=   '<p class="card-desc">' + escapeHtml(cmd.description) + '</p>';
      html +=   '<code class="card-template">' + highlightTemplate(cmd.template) + '</code>';
      html += '</button>';
    }
    commandListEl.innerHTML = html;
  }

  function findCommandById(id) {
    for (var i = 0; i < COMMANDS_DB.length; i++) {
      if (COMMANDS_DB[i].id === id) return COMMANDS_DB[i];
    }
    var syn = state.syntheticCommands || [];
    for (var j = 0; j < syn.length; j++) {
      if (syn[j].id === id) return syn[j];
    }
    return null;
  }

  function selectCommand(id) {
    var cmd = findCommandById(id);
    if (!cmd) return;

    state.selectedCommandId = id;
    state.paramValues = {};
    state.flagValues = {};

    // Defaults
    var params = cmd.params || [];
    for (var p = 0; p < params.length; p++) {
      state.paramValues[params[p].key] = params[p].default || '';
    }
    var flags = cmd.flags || [];
    for (var f = 0; f < flags.length; f++) {
      state.flagValues[flags[f].flag] = !!flags[f].default;
    }

    renderCommandList();
    renderBuilder(cmd);
  }

  // -------------------- CLI: Builder --------------------
  function renderBuilder(cmd) {
    builderEmpty.style.display = 'none';
    builderContent.classList.add('visible');

    builderCategory.textContent = cmd.category;
    builderTitle.textContent = cmd.title;
    builderDesc.textContent = cmd.description;

    // Warning
    if (cmd.warning && cmd.warning.trim()) {
      warningBanner.classList.add('visible');
      warningText.textContent = cmd.warning;
      // Danger styling for severe warnings
      var w = cmd.warning.toLowerCase();
      var isDanger = w.indexOf('danger') !== -1 || w.indexOf('permanently') !== -1 || w.indexOf('all rows') !== -1 || w.indexOf('deletes') !== -1;
      warningBanner.classList.toggle('danger', isDanger);
    } else {
      warningBanner.classList.remove('visible', 'danger');
      warningText.textContent = '';
    }

    renderParams(cmd);
    renderFlags(cmd);
    updateCommandOutput(cmd);
    renderFlagBreakdown(cmd);
  }

  function renderParams(cmd) {
    var params = cmd.params || [];
    if (params.length === 0) {
      paramsForm.innerHTML = '';
      paramsForm.style.display = 'none';
      noParamsNote.style.display = 'block';
      return;
    }
    paramsForm.style.display = 'grid';
    noParamsNote.style.display = 'none';

    var html = '';
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      var value = state.paramValues[p.key] !== undefined ? state.paramValues[p.key] : (p.default || '');
      html += '<div class="param-field">';
      html +=   '<label class="param-label" for="param-' + escapeHtml(p.key) + '">' + escapeHtml(p.label) + '</label>';
      html +=   '<input type="text" class="param-input" id="param-' + escapeHtml(p.key) + '" data-key="' + escapeHtml(p.key) + '" value="' + escapeHtml(value) + '" spellcheck="false" autocomplete="off">';
      html += '</div>';
    }
    paramsForm.innerHTML = html;
  }

  function renderFlags(cmd) {
    var flags = cmd.flags || [];
    if (flags.length === 0) {
      flagsList.innerHTML = '';
      flagsList.style.display = 'none';
      noFlagsNote.style.display = 'block';
      return;
    }
    flagsList.style.display = 'flex';
    noFlagsNote.style.display = 'none';

    var html = '';
    for (var i = 0; i < flags.length; i++) {
      var f = flags[i];
      var checked = !!state.flagValues[f.flag];
      var flagId = 'flag-' + i;
      html += '<label class="flag-item" for="' + flagId + '">';
      html +=   '<input type="checkbox" id="' + flagId + '" data-flag="' + escapeHtml(f.flag) + '"' + (checked ? ' checked' : '') + '>';
      html +=   '<div class="flag-info">';
      html +=     '<div class="flag-label-row">';
      html +=       '<span class="flag-name">' + escapeHtml(f.label) + '</span>';
      html +=       '<span class="flag-token">' + escapeHtml(f.flag) + '</span>';
      html +=     '</div>';
      html +=     '<p class="flag-desc">' + escapeHtml(f.description) + '</p>';
      html +=   '</div>';
      html += '</label>';
    }
    flagsList.innerHTML = html;
  }

  function buildCommandString(cmd) {
    var template = cmd.template || '';
    var params = cmd.params || [];
    var flags = cmd.flags || [];

    // Special case: echo overwrite/append toggle uses a flag whose "flag" is ">>"
    // We handle it by replacing the operator in the template when toggled.
    var output = template;

    // Apply param substitutions
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      var val = state.paramValues[p.key];
      if (val === undefined || val === null || val === '') {
        val = p.default || '';
      }
      output = output.split('{{' + p.key + '}}').join(val);
    }

    // Handle the echo append special case cleanly
    var hasAppendFlag = false;
    for (var f = 0; f < flags.length; f++) {
      if (flags[f].flag === '>>' && state.flagValues[flags[f].flag]) {
        hasAppendFlag = true;
      }
    }
    if (hasAppendFlag) {
      // Replace a standalone " > " with " >> " (only the redirection operator)
      output = output.replace(/ echo (\".*\"|'.*?'|[^\s]+) > /, function (m) {
        return m.replace(' > ', ' >> ');
      });
      // Fallback: simple replace of ' > ' if pattern didn't match
      if (output.indexOf(' >> ') === -1) {
        output = output.replace(' > ', ' >> ');
      }
    }

    // Collect flags to append (skip the special >> handled above and inline param flags handled separately)
    var appendFlags = [];
    for (var j = 0; j < flags.length; j++) {
      var flag = flags[j];
      if (!state.flagValues[flag.flag]) continue;
      if (flag.flag === '>>') continue; // handled above

      // Flags that contain {{param}} are inline substitutions (e.g. --name {{name}}, --tail {{lines}})
      if (flag.flag.indexOf('{{') !== -1) {
        var inline = flag.flag;
        for (var k = 0; k < params.length; k++) {
          var pk = params[k].key;
          var pv = state.paramValues[pk] !== undefined && state.paramValues[pk] !== '' ? state.paramValues[pk] : (params[k].default || '');
          inline = inline.split('{{' + pk + '}}').join(pv);
        }
        // Only add if the inline flag's referenced params have values or defaults
        appendFlags.push(inline);
        continue;
      }

      // Special case for ls: combine -l -a -h into -lah style nicely
      appendFlags.push(flag.flag);
    }

    // Special formatting for ls: combine short flags like -l -a -h into -lah
    if (cmd.id === 'linux-ls') {
      var shortFlags = [];
      var otherFlags = [];
      for (var s = 0; s < appendFlags.length; s++) {
        var af = appendFlags[s];
        var m = af.match(/^-([a-zA-Z])$/);
        if (m) { shortFlags.push(m[1]); }
        else { otherFlags.push(af); }
      }
      appendFlags = [];
      if (shortFlags.length > 0) {
        appendFlags.push('-' + shortFlags.join(''));
      }
      appendFlags = appendFlags.concat(otherFlags);
      // Rebuild ls command: "ls {{path}}" -> "ls -lah {{path}}"
      var pathVal = state.paramValues['path'] !== undefined && state.paramValues['path'] !== '' ? state.paramValues['path'] : '.';
      output = 'ls';
      if (appendFlags.length > 0) output += ' ' + appendFlags.join(' ');
      output += ' ' + pathVal;
      return output;
    }

    // Special formatting for ps aux: base is "ps aux", flag is grep pipe
    if (cmd.id === 'linux-ps') {
      var base = 'ps aux';
      for (var g = 0; g < flags.length; g++) {
        if (flags[g].flag.indexOf('| grep') !== -1 && state.flagValues[flags[g].flag]) {
          base += ' | grep "{{filter}}"';
          // no filter param defined; leave placeholder as hint or use a default
          base = base.replace('{{filter}}', 'node');
        }
      }
      return base;
    }

    // For docker run: flags like --name {{name}} and -p {{ports}} may duplicate if we append
    // and the template already includes {{image}} only. We need to insert flags before image.
    if (cmd.id === 'docker-run') {
      var imageVal = state.paramValues['image'] || 'nginx:latest';
      var runParts = ['docker', 'run'];
      for (var r = 0; r < flags.length; r++) {
        var rf = flags[r];
        if (!state.flagValues[rf.flag]) continue;
        var rfVal = rf.flag;
        for (var rp = 0; rp < params.length; rp++) {
          var rpk = params[rp].key;
          var rpv = state.paramValues[rpk] !== undefined && state.paramValues[rpk] !== '' ? state.paramValues[rpk] : (params[rp].default || '');
          rfVal = rfVal.split('{{' + rpk + '}}').join(rpv);
        }
        // For name/port flags, skip if value is empty
        if (rf.flag.indexOf('{{name}}') !== -1) {
          var nameVal = state.paramValues['name'] || '';
          if (!nameVal.trim()) continue;
        }
        if (rf.flag.indexOf('{{ports}}') !== -1) {
          var portVal = state.paramValues['ports'] || '';
          if (!portVal.trim()) continue;
        }
        runParts.push(rfVal);
      }
      runParts.push(imageVal);
      return runParts.join(' ');
    }

    // Generic: append flags that aren't inline substitutions already embedded
    if (appendFlags.length > 0) {
      // Avoid duplicating flags already present
      var existing = output;
      var toAdd = [];
      for (var a = 0; a < appendFlags.length; a++) {
        if (existing.indexOf(appendFlags[a]) === -1) {
          toAdd.push(appendFlags[a]);
        }
      }
      if (toAdd.length > 0) {
        // For commands like "git log ..." or "tar -xzf ..." we append at end,
        // but for some we want to insert before positional args. Keep it simple: append.
        output = output + ' ' + toAdd.join(' ');
      }
    }

    // Clean up extra spaces
    output = output.replace(/\s+/g, ' ').trim();
    return output;
  }

  function renderCommandOutput(cmd) {
    var raw = buildCommandString(cmd);
    // Syntax-ish highlight: first token as command, flags as flag tokens, {{}} leftovers as param
    var escaped = escapeHtml(raw);

    // Highlight remaining {{...}} if any
    escaped = escaped.replace(/\{\{(\w+)\}\}/g, function (_, k) {
      return '<span class="tok-param">{{' + escapeHtml(k) + '}}</span>';
    });

    // Highlight flags (-x, --long, +short) as tokens (simple heuristic)
    escaped = escaped.replace(/(^|[\s])(--?[a-zA-Z][a-zA-Z0-9-]*)(?=[\s=]|$)/g, function (m, pre, flag) {
      return pre + '<span class="tok-flag">' + flag + '</span>';
    });
    // Highlight +short style (dig)
    escaped = escaped.replace(/(^|[\s])(\+[a-zA-Z][a-zA-Z0-9-]*)(?=[\s]|$)/g, function (m, pre, flag) {
      return pre + '<span class="tok-flag">' + flag + '</span>';
    });

    commandOutput.innerHTML = escaped;
  }

  function updateCommandOutput(cmd) {
    if (!cmd) return;
    renderCommandOutput(cmd);
  }

  function renderFlagBreakdown(cmd) {
    var flags = cmd.flags || [];
    var active = [];
    for (var i = 0; i < flags.length; i++) {
      if (state.flagValues[flags[i].flag]) {
        active.push(flags[i]);
      }
    }
    if (active.length === 0) {
      flagBreakdown.innerHTML = '';
      noBreakdownNote.style.display = 'block';
      return;
    }
    noBreakdownNote.style.display = 'none';
    var html = '';
    for (var j = 0; j < active.length; j++) {
      var f = active[j];
      html += '<div class="breakdown-item">';
      html +=   '<span class="breakdown-token">' + escapeHtml(f.flag) + '</span>';
      html +=   '<span class="breakdown-desc"><strong>' + escapeHtml(f.label) + ':</strong> ' + escapeHtml(f.description) + '</span>';
      html += '</div>';
    }
    flagBreakdown.innerHTML = html;
  }

  function getSelectedCommand() {
    if (!state.selectedCommandId) return null;
    return findCommandById(state.selectedCommandId);
  }

  // -------------------- CLI: Copy --------------------
  function copyCommand() {
    var cmd = getSelectedCommand();
    if (!cmd) return;
    var text = buildCommandString(cmd);

    function onCopied() {
      copyText.textContent = 'Copied!';
      copyBtn.classList.add('copied');
      setTimeout(function () {
        copyText.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 1500);
    }

    function fallbackCopy(str) {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) onCopied();
      } catch (e) {
        document.body.removeChild(ta);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  // -------------------- Regex Workbench --------------------
  var REGEX_PRESETS = {
    email: {
      pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
      flags: 'g',
      sample: "Contact us at support@example.com or sales.team@company.co.uk.\nInvalid: hello@, @missing.com, plainaddress"
    },
    ipv4: {
      pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b',
      flags: 'g',
      sample: "Server IPs: 192.168.1.10, 10.0.0.255, 8.8.8.8\nBad: 999.123.0.1, 256.0.0.1, 1.2.3"
    },
    url: {
      pattern: "https?:\\/\\/[\\w.-]+(?:\\.[\\w.-]+)+(?:[\\/\\w.\\-~:?#[\\]@!$&'()*+,;=%]*)?",
      flags: 'g',
      sample: "Visit https://example.com or http://sub.domain.co.uk/path/to/page?x=1&y=2#top\nNot a URL: ftp:/broken, example.com"
    },
    date: {
      pattern: '\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b',
      flags: 'g',
      sample: "Dates: 2026-12-06, 2024-01-31, 1999-07-04\nInvalid: 2026-13-01, 2026-00-10, 26-12-06"
    },
    password: {
      pattern: '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=[\\]{};\\\'":\\\\|,.<>/?]).{8,}',
      flags: 'g',
      sample: "Strong: P@ssw0rd!  Tr0ub4dor&3  Secur3#Pass\nWeak: password  PASSWORD  Pass123  short1!"
    }
  };

  function getSafeFlags(input) {
    var raw = String(input || '');
    var allowed = { g: 1, i: 1, m: 1, s: 1, u: 1, y: 1 };
    var out = '';
    var seen = {};
    for (var i = 0; i < raw.length; i++) {
      var ch = raw[i];
      if (allowed[ch] && !seen[ch]) {
        seen[ch] = 1;
        out += ch;
      }
    }
    return out;
  }

  function buildRegex(pattern, flags) {
    var f = getSafeFlags(flags);
    if (!pattern) return { regex: null, flags: f, error: null };
    try {
      return { regex: new RegExp(pattern, f), flags: f, error: null };
    } catch (e) {
      return { regex: null, flags: f, error: e.message || 'Invalid regular expression' };
    }
  }

  function collectMatches(regex, text) {
    var matches = [];
    if (!regex || !text) return matches;

    var flags = regex.flags || '';
    if (flags.indexOf('g') === -1) {
      var m = regex.exec(text);
      if (m) {
        matches.push({
          index: m.index,
          value: m[0],
          groups: m.slice(1)
        });
      }
      return matches;
    }

    // Global: iterate
    var re = new RegExp(regex.source, flags);
    var guard = 0;
    var result;
    while ((result = re.exec(text)) !== null) {
      matches.push({
        index: result.index,
        value: result[0],
        groups: result.slice(1)
      });
      guard++;
      if (guard > 5000) break; // safety guard
      // Avoid zero-length infinite loops
      if (result[0] === '') {
        re.lastIndex++;
        if (re.lastIndex > text.length) break;
      }
    }
    return matches;
  }

  function renderHighlightedText(text, matches) {
    if (!text) {
      return '<span class="preview-placeholder">Your highlighted matches will appear here.</span>';
    }
    if (!matches || matches.length === 0) {
      return escapeHtml(text);
    }

    // Sort by index and build non-overlapping segments
    var sorted = matches.slice().sort(function (a, b) { return a.index - b.index; });
    var out = '';
    var cursor = 0;

    for (var i = 0; i < sorted.length; i++) {
      var m = sorted[i];
      var start = m.index;
      var end = m.index + m.value.length;

      if (end <= cursor) continue; // overlapping/duplicate
      if (start < cursor) start = cursor; // clamp overlap

      if (start > cursor) {
        out += escapeHtml(text.slice(cursor, start));
      }

      var matchText = text.slice(start, end);
      if (matchText.length === 0) {
        // zero-length match marker
        out += '<mark title="Zero-length match"></mark>';
      } else {
        out += '<mark>' + escapeHtml(matchText) + '</mark>';
      }
      cursor = end;
    }

    if (cursor < text.length) {
      out += escapeHtml(text.slice(cursor));
    }
    return out;
  }

  function renderMatchesList(matches) {
    if (!matches || matches.length === 0) {
      matchTags.innerHTML = '<p class="muted-note" id="no-matches-note">No matches found for the current pattern.</p>';
      matchesSummary.textContent = 'No matches yet';
      return;
    }

    var max = 200;
    var shown = matches.slice(0, max);
    var html = '';
    for (var i = 0; i < shown.length; i++) {
      var m = shown[i];
      var displayVal = m.value === '' ? '(empty match)' : m.value;
      html += '<span class="match-tag" title="Match at index ' + m.index + '">';
      html +=   '<span class="match-tag-index">' + (i + 1) + '</span>';
      html +=   '<span class="match-tag-value">' + escapeHtml(displayVal) + '</span>';
      html +=   '<span class="match-tag-pos">@ ' + m.index + '</span>';
      html += '</span>';
    }
    if (matches.length > max) {
      html += '<span class="muted-note">Showing first ' + max + ' of ' + matches.length + ' matches.</span>';
    }
    matchTags.innerHTML = html;
    matchesSummary.textContent = matches.length + (matches.length === 1 ? ' match' : ' matches');
  }

  function updateRegexWorkbench() {
    var pattern = regexPattern.value;
    var flags = regexFlags.value;
    var text = regexTestString.value;

    var built = buildRegex(pattern, flags);

    // Show sanitized flags hint only by not mutating user input; we just use sanitized flags internally
    if (built.error) {
      regexError.textContent = 'Invalid regex: ' + built.error;
      regexError.classList.add('visible');
      regexPreview.innerHTML = escapeHtml(text) || '<span class="preview-placeholder">Your highlighted matches will appear here.</span>';
      matchCount.textContent = 'Invalid pattern';
      matchCount.className = 'match-count error';
      renderMatchesList([]);
      matchesSummary.textContent = 'Fix the pattern to see matches';
      return;
    }

    regexError.textContent = '';
    regexError.classList.remove('visible');

    if (!pattern) {
      regexPreview.innerHTML = text
        ? escapeHtml(text)
        : '<span class="preview-placeholder">Your highlighted matches will appear here.</span>';
      matchCount.textContent = '0 matches';
      matchCount.className = 'match-count zero';
      matchTags.innerHTML = '<p class="muted-note">Matches will be listed here as you type.</p>';
      matchesSummary.textContent = 'No matches yet';
      return;
    }

    var matches = collectMatches(built.regex, text);
    regexPreview.innerHTML = renderHighlightedText(text, matches);

    var count = matches.length;
    matchCount.textContent = count + (count === 1 ? ' match' : ' matches');
    matchCount.className = 'match-count' + (count === 0 ? ' zero' : '');

    renderMatchesList(matches);
  }

  function applyPreset(name) {
    var preset = REGEX_PRESETS[name];
    if (!preset) return;
    regexPattern.value = preset.pattern;
    regexFlags.value = preset.flags;
    regexTestString.value = preset.sample;

    // Active state on preset buttons
    var btns = presetButtons.querySelectorAll('.preset-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-preset') === name);
    }
    updateRegexWorkbench();
  }

  // -------------------- Event Wiring --------------------
  function wireEvents() {
    // Nav
    navCli.addEventListener('click', function () { switchView('cli'); });
    navRegex.addEventListener('click', function () { switchView('regex'); });

    // Theme
    themeToggle.addEventListener('click', toggleTheme);

    // Search
    searchInput.addEventListener('input', function (e) {
      state.searchQuery = e.target.value;
      searchClear.classList.toggle('visible', state.searchQuery.length > 0);
      renderCommandList();
    });

    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      state.searchQuery = '';
      searchClear.classList.remove('visible');
      renderCommandList();
      searchInput.focus();
    });

    // Category filters (delegation)
    categoryFilters.addEventListener('click', function (e) {
      var btn = e.target.closest('.pill');
      if (!btn) return;
      var cat = btn.getAttribute('data-category');
      if (!cat) return;
      state.activeCategory = cat;
      var pills = categoryFilters.querySelectorAll('.pill');
      for (var i = 0; i < pills.length; i++) {
        pills[i].classList.toggle('active', pills[i].getAttribute('data-category') === cat);
      }
      renderCommandList();
    });

    // Command list selection (delegation)
    commandListEl.addEventListener('click', function (e) {
      var card = e.target.closest('.command-card');
      if (!card) return;
      var id = card.getAttribute('data-id');
      if (id) selectCommand(id);
    });

    // Params input (delegation)
    paramsForm.addEventListener('input', function (e) {
      var input = e.target.closest('.param-input');
      if (!input) return;
      var key = input.getAttribute('data-key');
      if (!key) return;
      state.paramValues[key] = input.value;
      var cmd = getSelectedCommand();
      if (cmd) updateCommandOutput(cmd);
    });

    // Flags toggle (delegation)
    flagsList.addEventListener('change', function (e) {
      var cb = e.target.closest('input[type="checkbox"]');
      if (!cb) return;
      var flag = cb.getAttribute('data-flag');
      if (!flag) return;
      state.flagValues[flag] = cb.checked;
      var cmd = getSelectedCommand();
      if (cmd) {
        updateCommandOutput(cmd);
        renderFlagBreakdown(cmd);
      }
    });

    // Copy
    copyBtn.addEventListener('click', copyCommand);

    // Regex inputs
    var debouncedUpdate = debounce(updateRegexWorkbench, 60);
    regexPattern.addEventListener('input', function () {
      // Clear active preset highlight when user types manually
      var btns = presetButtons.querySelectorAll('.preset-btn');
      for (var i = 0; i < btns.length; i++) { btns[i].classList.remove('active'); }
      debouncedUpdate();
    });
    regexFlags.addEventListener('input', function () {
      // sanitize visually on blur only; keep typing flexible
      debouncedUpdate();
    });
    regexFlags.addEventListener('blur', function () {
      regexFlags.value = getSafeFlags(regexFlags.value);
      updateRegexWorkbench();
    });
    regexTestString.addEventListener('input', debouncedUpdate);

    // Presets
    presetButtons.addEventListener('click', function (e) {
      var btn = e.target.closest('.preset-btn');
      if (!btn) return;
      var name = btn.getAttribute('data-preset');
      if (name) applyPreset(name);
    });

    // Clear regex test string
    regexClearBtn.addEventListener('click', function () {
      regexTestString.value = '';
      updateRegexWorkbench();
      regexTestString.focus();
    });

    // Keyboard shortcut: "/" focuses search when in CLI view (and not typing in an input)
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && state.activeView === 'cli') {
        var tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !document.activeElement.isContentEditable) {
          e.preventDefault();
          searchInput.focus();
        }
      }
    });
  }

  // -------------------- Init --------------------
  function init() {
    if (typeof COMMANDS_DB === 'undefined' || !Array.isArray(COMMANDS_DB)) {
      commandListEl.innerHTML = '<div class="empty-list"><p>Failed to load commands database.</p></div>';
      return;
    }

    commandCountPill.textContent = COMMANDS_DB.length + '+ commands';
    initTheme();
    wireEvents();
    renderCommandList();

    // Select the first command by default for a nice initial state
    if (COMMANDS_DB.length > 0) {
      selectCommand(COMMANDS_DB[0].id);
    }

    // Default regex demo so the workbench isn't empty
    applyPreset('email');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
