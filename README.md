# CommandForge

**CommandForge** is a complete, offline-first web application for developers that combines a **CLI Command Builder** and a **Live Regex Workbench** in one polished, dependency-free interface.

Built with pure **HTML5, CSS3, and Vanilla JavaScript** — no frameworks, no CDNs, no backend, no build step.

![CommandForge](https://img.shields.io/badge/status-ready-2fb88f) ![Offline](https://img.shields.io/badge/offline-first-4cc9a6) ![License](https://img.shields.io/badge/license-MIT-blue)

## Features

### CLI Command Builder
- **115+ real-world commands** across **Linux, Windows, Git, Networking, Docker, and SQL**.
- **Natural-language intent search** — type phrases like `i want to create a file` or `undo commit` and get the right commands instantly.
- **Smart Natural-Language Synthesizer** — when your query includes a filename, folder path, port, or URL, CommandForge generates ready-to-run `[Smart Match]` commands (e.g. `create a file app.py` → `touch app.py`, `kill port 3000` → `fuser -k 3000/tcp`, `download https://...` → `curl -LO ...`).
- **Stop-word filtering** — ignores filler words (`i`, `want`, `to`, `a`, `the`, `how`, etc.) so sentence-style queries still match.
- **Category filters** — quickly narrow by `Git`, `Linux`, `Windows`, `Networking`, `Docker`, or `SQL`.
- **Live command customizer** — edit parameters and toggle flags; the generated command updates in real time.
- **Flag breakdown** — see what each enabled flag does.
- **One-click copy** — copy the generated command to your clipboard with visual feedback.
- **Safety warnings** — destructive commands (like `rm -rf`, `DELETE`, `docker system prune -a`, Windows delete/repair commands) show prominent warning banners.

### Live Regex Workbench
- **Real-time match highlighting** — see matches highlighted as you type using safe `<mark>` rendering.
- **Match counter & extraction** — view total matches and a list of extracted match values with positions.
- **Quick presets** — load common patterns for Email, IPv4 Address, URL, ISO Date, and Strong Password.
- **Flag support** — use `g`, `i`, `m`, `s`, `u`, `y` flags.
- **Safe rendering** — user input is HTML-escaped before highlighting to prevent XSS.

### General
- **Dark/Light theme toggle** with `localStorage` persistence.
- **Responsive layout** that works on desktop, tablet, and mobile.
- **100% offline** — all data lives in `commands-data.js`; nothing leaves your browser.
- **GitHub Pages ready** — deploys as static files with no build process.

## Command Coverage

- **Linux (37):** file/folder ops, search, text processing, archives, disk/memory, processes, permissions, and more.
- **Windows (30):** CMD & PowerShell file ops, process/port management, networking, system repair, package management, execution policy.
- **Git (26):** init/clone, staging/commits, branching/merge/rebase, stash, reset/revert, logs, tags, cherry-pick.
- **Networking (17):** ping, curl/wget, ssh/scp, ports/DNS/routes/firewall checks.
- **Docker (15):** containers, images, logs, compose, cleanup.
- **SQL (12):** selects/joins/aggregates, inserts/updates/deletes, schema and performance.

## Project Structure

```text
CommandForge/
├── index.html          # App layout and structure
├── style.css           # Responsive UI, dark/light themes, terminal styling
├── commands-data.js    # Contributor-friendly command database (COMMANDS_DB)
├── app.js              # App logic (search, synthesizer, builder, regex, theme)
└── README.md           # Project documentation
```

## Run Locally (Offline)

You can use CommandForge in two ways:

### Option 1: Open directly (file://)
1. Download or clone this repository.
2. Double-click `index.html` to open it in your browser.

### Option 2: Serve locally (recommended)
Serving over HTTP mirrors how it will behave on GitHub Pages.

```bash
# From the project root
python -m http.server 8000
```

Then open: [http://localhost:8000](http://localhost:8000)

> Any static file server works (VS Code Live Server, `npx serve`, etc.). No dependencies need to be installed.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. In your repo, go to **Settings → Pages**.
3. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` (or your default branch) / `/ (root)`
4. Save. Your app will be live at:
   `https://<your-username>.github.io/<repo-name>/`

Because CommandForge uses relative asset paths (`./style.css`, `./app.js`, etc.), it works correctly on GitHub Pages project sites.

## How to Contribute

Contributions are welcome — especially new command packs!

### Add a new command

1. Open `commands-data.js`.
2. Append a new object to the `COMMANDS_DB` array.
3. Follow the schema below.
4. Test locally by opening the app and searching for your command.

### Command object schema

```js
{
  id: "unique-kebab-case-id",
  category: "Git" | "Linux" | "Windows" | "Networking" | "Docker" | "SQL",
  title: "Human readable name",
  description: "What this command does.",
  tags: ["natural language", "phrases", "people might type", "create file"],
  template: "command {{param}} --flag",
  params: [
    { label: "Label shown to user", key: "param", default: "defaultValue" }
  ],
  flags: [
    {
      label: "Flag label",
      flag: "-x",
      description: "What this flag does",
      default: false
    }
  ],
  warning: "" // Non-empty string for destructive/dangerous commands
}
```

### Schema notes

- **`id`**: must be unique and kebab-case (e.g., `git-stash-pop`).
- **`category`**: one of the supported categories. To add a new category, also update the filter pills in `index.html`, the badge styles in `style.css`, and the category map in `app.js`.
- **`tags`**: include natural phrases users might type (e.g., `"undo commit"`, `"create folder"`, `"check open port"`, `"kill port"`). This powers intent search.
- **`template`**: use `{{key}}` placeholders that match keys in `params`.
- **`params`**: each param becomes a labeled input in the customizer. `default` is pre-filled.
- **`flags`**: each flag becomes a toggle. `flag` is the token used when enabled (can include `{{key}}` for dynamic values). `default` controls initial state.
- **`warning`**: set a clear warning for destructive actions (e.g., data loss, overwrite, irreversible deletes). Leave as `""` for safe commands.

### Example contribution

```js
{
  id: "git-stash-save",
  category: "Git",
  title: "Stash Current Changes",
  description: "Temporarily shelve modified tracked files so you can work on something else.",
  tags: ["stash", "save changes", "shelf changes", "temporary save", "git stash"],
  template: "git stash push -m \"{{message}}\"",
  params: [
    { label: "Stash message", key: "message", default: "WIP: quick save" }
  ],
  flags: [
    { label: "Include untracked (-u)", flag: "-u", description: "Also stash untracked files.", default: false }
  ],
  warning: ""
}
```

### Contribution ideas
- Add more Windows PowerShell admin commands
- Add Kubernetes / kubectl commands
- Add Python/pip/venv and Node/npm commands
- Add more SQL dialect examples
- Improve regex presets
- Accessibility and UI polish

### Pull request checklist
- [ ] Command `id` is unique
- [ ] Template placeholders match param keys
- [ ] Tags include natural-language phrases
- [ ] Destructive commands include a `warning`
- [ ] Tested locally (search, customize, copy)

## Browser Support

Works in modern browsers that support ES5+ JavaScript, CSS custom properties, and the Clipboard API (with a fallback for older environments).
## Team Members & Roles

| Member | GitHub | Role & Contributions |
| :--- | :--- | :--- |
| **Ismail** | `@ismail-src` | Core Architecture, Command Engine & Regex Workbench |
| **Madi Alagu** | `@madialagum` | Documentation, Project Structure & Team Coordination |
| **Gagan** | `@gaganym46` | Cross-Browser & Mobile Responsive Testing |
| **Akash** | `@Akash28-11` | Command Database Expansion (SQL Module) |
| **Nikhil** | `@nikhilgowdapg28-ui` | UI Markup & Footer Integration |
## License

MIT — feel free to use, modify, and share.
