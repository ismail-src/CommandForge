/**
 * CommandForge - Command Database
 * --------------------------------
 * Contributor-friendly schema. To add a command, append an object with:
 * {
 *   id: "unique-kebab-case-id",
 *   category: "Git" | "Linux" | "Windows" | "Networking" | "Docker" | "SQL",
 *   title: "Human readable name",
 *   description: "What this command does.",
 *   tags: ["natural language", "phrases", "for search"],
 *   template: "command {{param}} --flag",
 *   params: [
 *     { label: "Label shown to user", key: "param", default: "defaultValue" }
 *   ],
 *   flags: [
 *     { label: "Flag label", flag: "-x", description: "What it does", default: false }
 *   ],
 *   warning: "" // Non-empty string for destructive/dangerous commands
 * }
 */
const COMMANDS_DB = [
  // ==================== LINUX / FILESYSTEM ====================
  {
    id: "linux-touch-create-file",
    category: "Linux",
    title: "Create an Empty File",
    description: "Create a new empty file or update the timestamp of an existing file.",
    tags: ["create file", "make file", "new file", "touch", "empty file", "add file"],
    template: "touch {{filename}}",
    params: [{ label: "File name", key: "filename", default: "notes.txt" }],
    flags: [],
    warning: ""
  },
  {
    id: "linux-echo-write-file",
    category: "Linux",
    title: "Create/Overwrite a File with Text",
    description: "Write text into a file, creating it if it doesn't exist or overwriting it if it does.",
    tags: ["create file", "make file", "write file", "overwrite file", "echo", "new file with content", "save text to file"],
    template: "echo \"{{content}}\" > {{filename}}",
    params: [
      { label: "File name", key: "filename", default: "hello.txt" },
      { label: "Content", key: "content", default: "Hello, world!" }
    ],
    flags: [
      { label: "Append instead of overwrite", flag: ">>", description: "Use >> to append to the end of the file instead of replacing its contents.", default: false }
    ],
    warning: "Using > overwrites the target file completely. Switch to append mode (>>) if you want to keep existing content."
  },
  {
    id: "linux-cat-read-file",
    category: "Linux",
    title: "View File Contents (cat)",
    description: "Print the contents of a file to the terminal.",
    tags: ["read file", "view file", "show file contents", "cat", "print file", "open file"],
    template: "cat {{filename}}",
    params: [{ label: "File name", key: "filename", default: "notes.txt" }],
    flags: [
      { label: "Show line numbers (-n)", flag: "-n", description: "Number all output lines.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-head",
    category: "Linux",
    title: "View First Lines of a File (head)",
    description: "Display the first N lines of a file.",
    tags: ["first lines", "head", "top of file", "preview file", "beginning of file"],
    template: "head -n {{lines}} {{filename}}",
    params: [
      { label: "Number of lines", key: "lines", default: "20" },
      { label: "File name", key: "filename", default: "app.log" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-tail-follow",
    category: "Linux",
    title: "Follow File Logs in Real Time (tail -f)",
    description: "Show the last lines of a file and keep streaming new lines as they are written.",
    tags: ["tail", "follow logs", "watch logs", "log file", "tail -f", "live logs", "monitor file"],
    template: "tail -f {{filename}}",
    params: [{ label: "File name", key: "filename", default: "/var/log/syslog" }],
    flags: [
      { label: "Show last N lines (-n)", flag: "-n {{lines}}", description: "Start by showing the last N lines.", default: true }
    ],
    warning: ""
  },
  {
    id: "linux-mkdir",
    category: "Linux",
    title: "Create a Directory (Folder)",
    description: "Create a new directory, including any missing parent directories.",
    tags: ["create folder", "make folder", "new directory", "mkdir", "create directory", "make dir"],
    template: "mkdir {{path}}",
    params: [{ label: "Directory path", key: "path", default: "projects/my-app" }],
    flags: [
      { label: "Create parents (-p)", flag: "-p", description: "Create parent directories as needed and do not error if existing.", default: true },
      { label: "Verbose (-v)", flag: "-v", description: "Print a message for each created directory.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-cp",
    category: "Linux",
    title: "Copy Files or Folders (cp)",
    description: "Copy files or directories from a source to a destination.",
    tags: ["copy file", "copy folder", "cp", "duplicate file", "copy directory"],
    template: "cp {{source}} {{destination}}",
    params: [
      { label: "Source", key: "source", default: "file.txt" },
      { label: "Destination", key: "destination", default: "backup/file.txt" }
    ],
    flags: [
      { label: "Recursive (-r)", flag: "-r", description: "Copy directories recursively.", default: false },
      { label: "Preserve attributes (-p)", flag: "-p", description: "Preserve mode, ownership, and timestamps.", default: false },
      { label: "Verbose (-v)", flag: "-v", description: "Explain what is being done.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-mv",
    category: "Linux",
    title: "Move or Rename a File/Folder (mv)",
    description: "Move a file or directory to a new location, or rename it.",
    tags: ["move file", "rename file", "mv", "rename folder", "move folder", "change name"],
    template: "mv {{source}} {{destination}}",
    params: [
      { label: "Source", key: "source", default: "old-name.txt" },
      { label: "Destination / new name", key: "destination", default: "new-name.txt" }
    ],
    flags: [
      { label: "Interactive (-i)", flag: "-i", description: "Prompt before overwriting.", default: true },
      { label: "Verbose (-v)", flag: "-v", description: "Explain what is being done.", default: false }
    ],
    warning: "Moving to an existing path may overwrite files. Use -i to be prompted."
  },
  {
    id: "linux-rm",
    category: "Linux",
    title: "Remove Files or Directories (rm)",
    description: "Delete files or directories. Use with extreme caution, especially with recursive/force flags.",
    tags: ["delete file", "remove file", "delete folder", "remove directory", "rm", "delete"],
    template: "rm {{target}}",
    params: [{ label: "Target path", key: "target", default: "./old-folder" }],
    flags: [
      { label: "Recursive (-r)", flag: "-r", description: "Remove directories and their contents recursively.", default: false },
      { label: "Force (-f)", flag: "-f", description: "Ignore nonexistent files and never prompt.", default: false },
      { label: "Interactive (-i)", flag: "-i", description: "Prompt before every removal.", default: true }
    ],
    warning: "DANGER: 'rm -rf' permanently deletes files without recovery. Double-check the target path before running."
  },
  {
    id: "linux-ln-symlink",
    category: "Linux",
    title: "Create a Symbolic Link (ln -s)",
    description: "Create a symlink pointing to a target file or directory.",
    tags: ["symlink", "symbolic link", "ln -s", "shortcut", "link file"],
    template: "ln -s {{target}} {{link_name}}",
    params: [
      { label: "Target (real path)", key: "target", default: "/var/www/app" },
      { label: "Link name", key: "link_name", default: "app-link" }
    ],
    flags: [
      { label: "Force (-f)", flag: "-f", description: "Remove existing destination files.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-ls",
    category: "Linux",
    title: "List Files and Directories (ls)",
    description: "List directory contents with detailed information including hidden files.",
    tags: ["list files", "show files", "ls", "directory contents", "see files", "list folder", "hidden files"],
    template: "ls {{path}}",
    params: [{ label: "Path", key: "path", default: "." }],
    flags: [
      { label: "Long format (-l)", flag: "-l", description: "Use a long listing format with permissions, owner, size, and date.", default: true },
      { label: "All files (-a)", flag: "-a", description: "Include hidden files (those starting with .).", default: true },
      { label: "Human readable (-h)", flag: "-h", description: "Show sizes in human-readable units (K, M, G).", default: true }
    ],
    warning: ""
  },
  {
    id: "linux-find",
    category: "Linux",
    title: "Find Files by Name (find)",
    description: "Search for files and directories matching a name pattern.",
    tags: ["find file", "search file", "locate file", "find by name", "search for file", "find files"],
    template: "find {{path}} -name \"{{pattern}}\"",
    params: [
      { label: "Search path", key: "path", default: "." },
      { label: "Name pattern", key: "pattern", default: "*.log" }
    ],
    flags: [
      { label: "Case insensitive (-iname)", flag: "-iname", description: "Match name case-insensitively (replaces -name).", default: false },
      { label: "Files only (-type f)", flag: "-type f", description: "Match only regular files.", default: false },
      { label: "Directories only (-type d)", flag: "-type d", description: "Match only directories.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-find-size-mtime",
    category: "Linux",
    title: "Find Files by Size or Modified Time",
    description: "Locate files larger than a size or modified within a time window.",
    tags: ["find large files", "disk usage", "old files", "recent files", "find by size", "find by modified time"],
    template: "find {{path}} -type f -size {{size}} -mtime {{mtime}}",
    params: [
      { label: "Search path", key: "path", default: "." },
      { label: "Size (e.g. +100M, -10k)", key: "size", default: "+100M" },
      { label: "Modified days (e.g. -7)", key: "mtime", default: "-7" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-find-delete",
    category: "Linux",
    title: "Find and Delete Files",
    description: "Find files matching a pattern and delete them. Useful for cleaning build artifacts.",
    tags: ["delete matching files", "cleanup", "find delete", "remove logs", "clean files"],
    template: "find {{path}} -name \"{{pattern}}\" -delete",
    params: [
      { label: "Search path", key: "path", default: "." },
      { label: "Name pattern", key: "pattern", default: "*.tmp" }
    ],
    flags: [
      { label: "Print before delete (-print)", flag: "-print", description: "Print file names before deleting (place before -delete in manual edits).", default: false }
    ],
    warning: "DANGER: This permanently deletes matching files. Run without -delete first to preview matches."
  },
  {
    id: "linux-grep",
    category: "Linux",
    title: "Search Text Inside Files (grep)",
    description: "Recursively search for a text pattern inside files and show matching lines.",
    tags: ["search text", "grep", "find in files", "search code", "find string", "search inside file", "replace text find"],
    template: "grep \"{{pattern}}\" {{path}}",
    params: [
      { label: "Search pattern", key: "pattern", default: "TODO" },
      { label: "File or path", key: "path", default: "." }
    ],
    flags: [
      { label: "Recursive (-r)", flag: "-r", description: "Search directories recursively.", default: true },
      { label: "Line numbers (-n)", flag: "-n", description: "Show line numbers for matches.", default: true },
      { label: "Case insensitive (-i)", flag: "-i", description: "Ignore case distinctions.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-sed-replace",
    category: "Linux",
    title: "Find and Replace Text in File (sed)",
    description: "Replace occurrences of a pattern in a file. Use in-place mode carefully.",
    tags: ["replace text", "find and replace", "sed", "edit file text", "substitute text", "replace in file"],
    template: "sed 's/{{find}}/{{replace}}/g' {{filename}}",
    params: [
      { label: "Find pattern", key: "find", default: "oldText" },
      { label: "Replace with", key: "replace", default: "newText" },
      { label: "File name", key: "filename", default: "config.txt" }
    ],
    flags: [
      { label: "In-place edit (-i)", flag: "-i", description: "Edit the file in place (GNU sed). On macOS use -i ''.", default: false }
    ],
    warning: "Using -i modifies the file in place. Consider making a backup first."
  },
  {
    id: "linux-awk",
    category: "Linux",
    title: "Extract Columns from Text (awk)",
    description: "Print specific columns/fields from structured text output.",
    tags: ["awk", "columns", "extract column", "parse text", "print field", "text processing"],
    template: "awk '{print {{field}}}' {{filename}}",
    params: [
      { label: "Field expression (e.g. $1, $1,$3)", key: "field", default: "$1" },
      { label: "File name (or omit for pipe)", key: "filename", default: "data.txt" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-wc-lines",
    category: "Linux",
    title: "Count Lines/Words in a File (wc)",
    description: "Count lines, words, and bytes in a file.",
    tags: ["count lines", "line count", "wc", "word count", "how many lines"],
    template: "wc -l {{filename}}",
    params: [{ label: "File name", key: "filename", default: "app.log" }],
    flags: [],
    warning: ""
  },
  {
    id: "linux-sort-uniq",
    category: "Linux",
    title: "Sort and Deduplicate Lines",
    description: "Sort lines and remove duplicates, useful for cleaning lists or logs.",
    tags: ["sort", "uniq", "dedupe", "unique lines", "remove duplicates", "sort file"],
    template: "sort {{filename}} | uniq",
    params: [{ label: "File name", key: "filename", default: "names.txt" }],
    flags: [
      { label: "Count occurrences (-c)", flag: "-c", description: "Prefix lines by the number of occurrences (use with uniq).", default: false },
      { label: "Numeric sort (-n)", flag: "-n", description: "Sort numerically (apply to sort).", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-diff",
    category: "Linux",
    title: "Compare Two Files (diff)",
    description: "Show line-by-line differences between two files.",
    tags: ["diff", "compare files", "difference", "file compare", "changes between files"],
    template: "diff {{file1}} {{file2}}",
    params: [
      { label: "First file", key: "file1", default: "old.txt" },
      { label: "Second file", key: "file2", default: "new.txt" }
    ],
    flags: [
      { label: "Unified format (-u)", flag: "-u", description: "Show unified context diff (easier to read).", default: true },
      { label: "Side by side (-y)", flag: "-y", description: "Show files side by side.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-tar-compress",
    category: "Linux",
    title: "Compress Files into tar.gz",
    description: "Create a compressed .tar.gz archive from files or a directory.",
    tags: ["compress", "tar", "archive", "zip tar", "tar.gz", "backup folder", "create archive"],
    template: "tar -czvf {{archive}} {{source}}",
    params: [
      { label: "Archive name", key: "archive", default: "backup.tar.gz" },
      { label: "Source file/folder", key: "source", default: "my-folder" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-tar-extract",
    category: "Linux",
    title: "Extract a .tar.gz Archive",
    description: "Extract files from a compressed tar.gz archive into a target directory.",
    tags: ["extract", "untar", "unzip tar", "decompress", "tar.gz", "archive extract"],
    template: "tar -xzf {{archive}} -C {{destination}}",
    params: [
      { label: "Archive file", key: "archive", default: "backup.tar.gz" },
      { label: "Destination directory", key: "destination", default: "." }
    ],
    flags: [
      { label: "Verbose (-v)", flag: "-v", description: "List files as they are extracted.", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-zip",
    category: "Linux",
    title: "Create a ZIP Archive",
    description: "Compress files or folders into a .zip archive.",
    tags: ["zip", "compress zip", "create zip", "archive zip"],
    template: "zip -r {{archive}} {{source}}",
    params: [
      { label: "Archive name", key: "archive", default: "archive.zip" },
      { label: "Source file/folder", key: "source", default: "my-folder" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-unzip",
    category: "Linux",
    title: "Extract a ZIP Archive",
    description: "Extract files from a .zip archive.",
    tags: ["unzip", "extract zip", "decompress zip", "unpack zip"],
    template: "unzip {{archive}} -d {{destination}}",
    params: [
      { label: "Archive file", key: "archive", default: "archive.zip" },
      { label: "Destination directory", key: "destination", default: "." }
    ],
    flags: [
      { label: "Overwrite without prompt (-o)", flag: "-o", description: "Overwrite existing files without prompting.", default: false }
    ],
    warning: "Overwriting files may replace existing content."
  },
  {
    id: "linux-df-disk-space",
    category: "Linux",
    title: "Check Disk Space (df)",
    description: "Show disk space usage for mounted filesystems.",
    tags: ["disk space", "storage", "df", "free space", "disk usage", "how much space"],
    template: "df -h {{path}}",
    params: [{ label: "Path (optional)", key: "path", default: "." }],
    flags: [],
    warning: ""
  },
  {
    id: "linux-du-folder-size",
    category: "Linux",
    title: "Check Folder Size (du)",
    description: "Show the disk size of a directory and its contents.",
    tags: ["folder size", "directory size", "du", "how big is folder", "disk usage folder"],
    template: "du -sh {{path}}",
    params: [{ label: "Path", key: "path", default: "." }],
    flags: [],
    warning: ""
  },
  {
    id: "linux-free-memory",
    category: "Linux",
    title: "Check Memory/RAM Usage (free)",
    description: "Display total, used, and free memory in human-readable units.",
    tags: ["memory", "ram", "free", "memory usage", "how much ram"],
    template: "free -h",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "linux-ps",
    category: "Linux",
    title: "List Running Processes (ps)",
    description: "Show currently running processes with CPU and memory usage details.",
    tags: ["processes", "running processes", "ps", "task list", "what is running", "process list"],
    template: "ps aux",
    params: [],
    flags: [
      { label: "Filter with grep", flag: "| grep {{filter}}", description: "Pipe output to grep to filter by name (uses a manual edit).", default: false }
    ],
    warning: ""
  },
  {
    id: "linux-top",
    category: "Linux",
    title: "Monitor Processes Live (top)",
    description: "Display real-time system process activity and resource usage.",
    tags: ["top", "monitor processes", "cpu usage", "live processes", "system monitor", "htop"],
    template: "top",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "linux-kill",
    category: "Linux",
    title: "Kill a Process by PID (kill)",
    description: "Send a signal to a process, commonly to terminate it.",
    tags: ["kill process", "stop process", "terminate", "kill pid", "end process"],
    template: "kill {{signal}} {{pid}}",
    params: [
      { label: "PID", key: "pid", default: "1234" },
      { label: "Signal (e.g. -9, -15)", key: "signal", default: "-15" }
    ],
    flags: [],
    warning: "Killing a process can cause data loss. Prefer -15 (graceful) before -9 (force)."
  },
  {
    id: "linux-pkill",
    category: "Linux",
    title: "Kill Processes by Name (pkill)",
    description: "Terminate processes matching a name pattern.",
    tags: ["kill by name", "pkill", "stop app", "kill process name"],
    template: "pkill {{name}}",
    params: [{ label: "Process name pattern", key: "name", default: "node" }],
    flags: [
      { label: "Force (-9)", flag: "-9", description: "Send SIGKILL instead of SIGTERM.", default: false }
    ],
    warning: "This may stop multiple processes matching the name. Verify the target first."
  },
  {
    id: "linux-nohup",
    category: "Linux",
    title: "Run a Command in Background (nohup)",
    description: "Run a command immune to hangups, with output redirected to a log file.",
    tags: ["background process", "nohup", "run in background", "keep running", "detach process"],
    template: "nohup {{command}} > {{logfile}} 2>&1 &",
    params: [
      { label: "Command", key: "command", default: "python app.py" },
      { label: "Log file", key: "logfile", default: "output.log" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "linux-crontab-list",
    category: "Linux",
    title: "List Cron Jobs (crontab -l)",
    description: "Display the current user's scheduled cron jobs.",
    tags: ["cron", "crontab", "scheduled tasks", "cron jobs", "list cron"],
    template: "crontab -l",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "linux-uname",
    category: "Linux",
    title: "Show System Information (uname)",
    description: "Print system kernel and machine information.",
    tags: ["system info", "uname", "kernel version", "os info", "linux version"],
    template: "uname -a",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "linux-history",
    category: "Linux",
    title: "Show Command History",
    description: "Display the shell command history.",
    tags: ["history", "command history", "previous commands", "recent commands"],
    template: "history | tail -n {{count}}",
    params: [{ label: "Number of recent commands", key: "count", default: "50" }],
    flags: [],
    warning: ""
  },
  {
    id: "linux-chmod",
    category: "Linux",
    title: "Change File Permissions (chmod)",
    description: "Modify read, write, and execute permissions for a file or directory.",
    tags: ["permissions", "chmod", "make executable", "file permissions", "change permissions"],
    template: "chmod {{mode}} {{path}}",
    params: [
      { label: "Mode", key: "mode", default: "755" },
      { label: "File or directory", key: "path", default: "script.sh" }
    ],
    flags: [
      { label: "Recursive (-R)", flag: "-R", description: "Apply permissions recursively to directories and contents.", default: false },
      { label: "Verbose (-v)", flag: "-v", description: "Output a diagnostic for every file processed.", default: false }
    ],
    warning: "Incorrect permissions can break access or expose sensitive files. Double-check the mode before running."
  },
  {
    id: "linux-chown",
    category: "Linux",
    title: "Change File Owner (chown)",
    description: "Change the owner and/or group of a file or directory.",
    tags: ["chown", "owner", "ownership", "change owner", "file owner"],
    template: "chown {{owner}}:{{group}} {{path}}",
    params: [
      { label: "Owner", key: "owner", default: "www-data" },
      { label: "Group", key: "group", default: "www-data" },
      { label: "Path", key: "path", default: "/var/www/app" }
    ],
    flags: [
      { label: "Recursive (-R)", flag: "-R", description: "Apply ownership recursively.", default: false }
    ],
    warning: "Changing ownership can break application access. Verify the target path and user."
  },

  // ==================== WINDOWS (CMD & PowerShell) ====================
  {
    id: "win-new-item-file",
    category: "Windows",
    title: "Create an Empty File (PowerShell)",
    description: "Create a new empty file using PowerShell's New-Item cmdlet.",
    tags: ["create file", "new file", "windows create file", "powershell new file", "make file", "touch windows"],
    template: "New-Item -ItemType File -Path {{path}} -Force",
    params: [{ label: "File path", key: "path", default: ".\\notes.txt" }],
    flags: [],
    warning: ""
  },
  {
    id: "win-type-nul-create-file",
    category: "Windows",
    title: "Create an Empty File (CMD)",
    description: "Create an empty file using the classic CMD type nul redirection.",
    tags: ["create file", "cmd create file", "type nul", "make file windows", "empty file cmd"],
    template: "type nul > {{filename}}",
    params: [{ label: "File name", key: "filename", default: "notes.txt" }],
    flags: [],
    warning: "This will overwrite the file if it already exists."
  },
  {
    id: "win-set-content",
    category: "Windows",
    title: "Write Text to a File (PowerShell)",
    description: "Write or overwrite a file with specified content using Set-Content.",
    tags: ["write file", "create file content", "set-content", "powershell write file", "overwrite file windows"],
    template: "Set-Content -Path {{path}} -Value \"{{content}}\"",
    params: [
      { label: "File path", key: "path", default: ".\\hello.txt" },
      { label: "Content", key: "content", default: "Hello, world!" }
    ],
    flags: [],
    warning: "Set-Content overwrites the target file. Use Add-Content to append instead."
  },
  {
    id: "win-echo-write-file",
    category: "Windows",
    title: "Write/Append Text to a File (CMD echo)",
    description: "Write text to a file using CMD echo redirection.",
    tags: ["write file", "echo", "cmd echo", "create file windows", "append file windows"],
    template: "echo {{content}} > {{filename}}",
    params: [
      { label: "File name", key: "filename", default: "hello.txt" },
      { label: "Content", key: "content", default: "Hello, world!" }
    ],
    flags: [
      { label: "Append instead of overwrite", flag: ">>", description: "Use >> to append to the end of the file.", default: false }
    ],
    warning: "Using > overwrites the target file completely. Use >> to append."
  },
  {
    id: "win-mkdir",
    category: "Windows",
    title: "Create a Folder (mkdir)",
    description: "Create a new directory on Windows (CMD/PowerShell).",
    tags: ["create folder", "make directory", "mkdir windows", "new folder", "create directory windows"],
    template: "mkdir {{path}}",
    params: [{ label: "Folder path", key: "path", default: "projects\\my-app" }],
    flags: [],
    warning: ""
  },
  {
    id: "win-dir-list",
    category: "Windows",
    title: "List Files Including Hidden (dir)",
    description: "List directory contents including hidden and system files using CMD.",
    tags: ["list files", "dir", "show files", "hidden files windows", "directory listing cmd"],
    template: "dir {{path}} /a",
    params: [{ label: "Path", key: "path", default: "." }],
    flags: [
      { label: "Wide format (/w)", flag: "/w", description: "Use wide list format.", default: false },
      { label: "Subdirectories (/s)", flag: "/s", description: "List files in specified directory and all subdirectories.", default: false }
    ],
    warning: ""
  },
  {
    id: "win-get-childitem",
    category: "Windows",
    title: "List Files Including Hidden (PowerShell)",
    description: "List files and folders using PowerShell Get-ChildItem, including hidden items.",
    tags: ["list files", "powershell ls", "get-childitem", "hidden files", "show files windows"],
    template: "Get-ChildItem -Path {{path}} -Force",
    params: [{ label: "Path", key: "path", default: "." }],
    flags: [
      { label: "Recurse (-Recurse)", flag: "-Recurse", description: "List items in subdirectories too.", default: false }
    ],
    warning: ""
  },
  {
    id: "win-copy-item",
    category: "Windows",
    title: "Copy Folders/Files Recursively (PowerShell)",
    description: "Copy files or directories, including nested contents, using Copy-Item.",
    tags: ["copy folder", "copy files", "copy-item", "powershell copy", "xcopy alternative"],
    template: "Copy-Item -Path {{source}} -Destination {{destination}} -Recurse -Force",
    params: [
      { label: "Source", key: "source", default: ".\\src" },
      { label: "Destination", key: "destination", default: ".\\backup\\src" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "win-xcopy",
    category: "Windows",
    title: "Copy Folders (xcopy)",
    description: "Copy directories and subdirectories using CMD xcopy.",
    tags: ["xcopy", "copy folder windows", "copy directory cmd", "backup folder windows"],
    template: "xcopy {{source}} {{destination}} /E /I /Y",
    params: [
      { label: "Source", key: "source", default: "src" },
      { label: "Destination", key: "destination", default: "backup\\src" }
    ],
    flags: [],
    warning: "Existing files in destination may be overwritten when /Y is used."
  },
  {
    id: "win-move-rename",
    category: "Windows",
    title: "Move or Rename a File/Folder (move / Rename-Item)",
    description: "Move or rename files and folders on Windows.",
    tags: ["move file", "rename file", "rename folder windows", "move folder windows", "rename-item"],
    template: "Move-Item -Path {{source}} -Destination {{destination}}",
    params: [
      { label: "Source", key: "source", default: ".\\old-name.txt" },
      { label: "Destination / new name", key: "destination", default: ".\\new-name.txt" }
    ],
    flags: [
      { label: "Force (-Force)", flag: "-Force", description: "Overwrite destination if it exists.", default: false }
    ],
    warning: "This may overwrite the destination if it already exists."
  },
  {
    id: "win-del-file",
    category: "Windows",
    title: "Delete a File (CMD del)",
    description: "Delete one or more files using CMD.",
    tags: ["delete file", "del", "remove file windows", "erase file"],
    template: "del /f /q {{target}}",
    params: [{ label: "Target file/pattern", key: "target", default: ".\\old.log" }],
    flags: [],
    warning: "DANGER: This permanently deletes files. Double-check the target path."
  },
  {
    id: "win-rmdir",
    category: "Windows",
    title: "Delete a Folder Recursively (rmdir)",
    description: "Remove a directory and all its contents on Windows.",
    tags: ["delete folder", "remove directory", "rmdir", "delete directory windows", "rm windows"],
    template: "rmdir /s /q {{path}}",
    params: [{ label: "Folder path", key: "path", default: ".\\old-folder" }],
    flags: [],
    warning: "DANGER: /s /q removes the folder and all contents without prompting. This cannot be undone."
  },
  {
    id: "win-where",
    category: "Windows",
    title: "Locate an Executable (where)",
    description: "Find the full path of an executable on the system PATH.",
    tags: ["where", "which windows", "find executable", "locate command", "command path"],
    template: "where {{program}}",
    params: [{ label: "Program name", key: "program", default: "python" }],
    flags: [],
    warning: ""
  },
  {
    id: "win-findstr",
    category: "Windows",
    title: "Search Text Inside Files (findstr)",
    description: "Search for a text pattern in files (CMD).",
    tags: ["search text", "findstr", "grep windows", "find in files windows", "search inside files"],
    template: "findstr /s /i /n \"{{pattern}}\" {{path}}",
    params: [
      { label: "Search pattern", key: "pattern", default: "TODO" },
      { label: "Path/pattern", key: "path", default: "*.txt" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "win-get-filehash",
    category: "Windows",
    title: "Verify File Checksum (Get-FileHash)",
    description: "Compute a cryptographic hash for a file to verify integrity.",
    tags: ["checksum", "hash", "sha256", "file hash", "verify file", "integrity"],
    template: "Get-FileHash -Path {{path}} -Algorithm {{algorithm}}",
    params: [
      { label: "File path", key: "path", default: ".\\installer.exe" },
      { label: "Algorithm", key: "algorithm", default: "SHA256" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "win-tasklist",
    category: "Windows",
    title: "List Running Processes (tasklist)",
    description: "Show all running processes on Windows.",
    tags: ["process list", "tasklist", "running processes windows", "list tasks", "running apps"],
    template: "tasklist",
    params: [],
    flags: [
      { label: "Filter by name (/FI)", flag: "/FI \"IMAGENAME eq {{name}}\"", description: "Filter by image name (replace {{name}} manually).", default: false }
    ],
    warning: ""
  },
  {
    id: "win-taskkill-im",
    category: "Windows",
    title: "Kill a Process by Name (taskkill)",
    description: "Force-terminate a process by image name on Windows.",
    tags: ["kill process", "taskkill", "stop app windows", "end task", "kill app by name"],
    template: "taskkill /F /IM {{name}}",
    params: [{ label: "Process image name", key: "name", default: "node.exe" }],
    flags: [],
    warning: "Force-killing a process can cause unsaved data loss."
  },
  {
    id: "win-taskkill-pid",
    category: "Windows",
    title: "Kill a Process by PID (taskkill)",
    description: "Force-terminate a process by PID on Windows.",
    tags: ["kill pid", "taskkill pid", "stop process windows", "end process by pid"],
    template: "taskkill /F /PID {{pid}}",
    params: [{ label: "PID", key: "pid", default: "1234" }],
    flags: [],
    warning: "Force-killing a process can cause unsaved data loss."
  },
  {
    id: "win-netstat-port",
    category: "Windows",
    title: "Find PID Using a Port (netstat)",
    description: "Find which process is listening on a specific port on Windows.",
    tags: ["port", "find port", "netstat", "port in use windows", "check port windows", "pid by port"],
    template: "netstat -ano | findstr :{{port}}",
    params: [{ label: "Port", key: "port", default: "3000" }],
    flags: [],
    warning: ""
  },
  {
    id: "win-ipconfig",
    category: "Windows",
    title: "Show Network Configuration (ipconfig)",
    description: "Display IP configuration details for all network adapters.",
    tags: ["ipconfig", "ip address", "network config windows", "dns", "network info"],
    template: "ipconfig /all",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "win-ipconfig-flushdns",
    category: "Windows",
    title: "Flush DNS Cache (ipconfig)",
    description: "Clear the local DNS resolver cache to fix stale DNS issues.",
    tags: ["flush dns", "clear dns", "dns cache", "ipconfig flushdns", "dns problem"],
    template: "ipconfig /flushdns",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "win-systeminfo",
    category: "Windows",
    title: "Show System Information (systeminfo)",
    description: "Display detailed OS, memory, and hardware configuration.",
    tags: ["system info", "windows specs", "ram info", "os version windows", "systeminfo"],
    template: "systeminfo",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "win-sfc-scan",
    category: "Windows",
    title: "Repair System Files (SFC /scannow)",
    description: "Scan and repair corrupted Windows system files.",
    tags: ["sfc", "repair windows", "system file check", "corrupt files", "fix windows"],
    template: "sfc /scannow",
    params: [],
    flags: [],
    warning: "Run in an elevated (Administrator) terminal. The scan can take several minutes."
  },
  {
    id: "win-dism-restore",
    category: "Windows",
    title: "Repair Windows Image (DISM)",
    description: "Repair the Windows component store using DISM.",
    tags: ["dism", "repair windows image", "restore health", "windows update fix"],
    template: "DISM /Online /Cleanup-Image /RestoreHealth",
    params: [],
    flags: [],
    warning: "Run in an elevated (Administrator) terminal. Requires internet access and may take a while."
  },
  {
    id: "win-chkdsk",
    category: "Windows",
    title: "Check Disk for Errors (chkdsk)",
    description: "Scan a disk for filesystem errors and bad sectors.",
    tags: ["chkdsk", "disk check", "check disk", "repair disk", "filesystem errors"],
    template: "chkdsk {{drive}} {{mode}}",
    params: [
      { label: "Drive letter", key: "drive", default: "C:" },
      { label: "Mode (/F fix, /R recover)", key: "mode", default: "/F" }
    ],
    flags: [],
    warning: "Disk checks may require a reboot and can take a long time. Back up important data first."
  },
  {
    id: "win-winget-install",
    category: "Windows",
    title: "Install a Package (winget)",
    description: "Install an application using the Windows Package Manager.",
    tags: ["winget", "install app", "package manager windows", "install software"],
    template: "winget install --id {{package}} -e",
    params: [{ label: "Package ID", key: "package", default: "Git.Git" }],
    flags: [
      { label: "Silent (--silent)", flag: "--silent", description: "Run installer in silent mode.", default: false }
    ],
    warning: ""
  },
  {
    id: "win-winget-upgrade-all",
    category: "Windows",
    title: "Upgrade All Packages (winget)",
    description: "Upgrade all installed packages managed by winget.",
    tags: ["winget upgrade", "update apps", "upgrade all", "windows update apps"],
    template: "winget upgrade --all",
    params: [],
    flags: [
      { label: "Include unknown (--include-unknown)", flag: "--include-unknown", description: "Upgrade packages even if version can't be determined.", default: false }
    ],
    warning: "This may update many applications and can take time."
  },
  {
    id: "win-execution-policy",
    category: "Windows",
    title: "Set PowerShell Script Execution Policy",
    description: "View or change the PowerShell execution policy to allow running local scripts.",
    tags: ["execution policy", "powershell scripts disabled", "cannot run script", "set-executionpolicy", "script permission windows"],
    template: "Set-ExecutionPolicy -Scope {{scope}} -ExecutionPolicy {{policy}}",
    params: [
      { label: "Scope", key: "scope", default: "CurrentUser" },
      { label: "Policy", key: "policy", default: "RemoteSigned" }
    ],
    flags: [],
    warning: "Changing execution policy affects script security. Use the least permissive scope/policy that meets your needs."
  },
  {
    id: "win-get-execution-policy",
    category: "Windows",
    title: "Check PowerShell Execution Policy",
    description: "Display the current PowerShell execution policy.",
    tags: ["execution policy", "get-executionpolicy", "powershell policy", "script permission"],
    template: "Get-ExecutionPolicy -List",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "win-shutdown-restart",
    category: "Windows",
    title: "Restart or Shutdown Windows",
    description: "Restart or shut down the machine from the command line.",
    tags: ["restart windows", "shutdown windows", "reboot", "shutdown command"],
    template: "shutdown {{action}} /t {{seconds}}",
    params: [
      { label: "Action (/r restart, /s shutdown)", key: "action", default: "/r" },
      { label: "Delay seconds", key: "seconds", default: "0" }
    ],
    flags: [
      { label: "Force close apps (/f)", flag: "/f", description: "Force running applications to close.", default: false }
    ],
    warning: "This will restart or shut down your computer. Save your work first."
  },  // ==================== GIT ====================
  {
    id: "git-init",
    category: "Git",
    title: "Initialize a Repository",
    description: "Create a new Git repository in the current directory.",
    tags: ["git init", "new repo", "initialize repo", "start git", "create repository"],
    template: "git init {{directory}}",
    params: [{ label: "Directory (optional)", key: "directory", default: "." }],
    flags: [],
    warning: ""
  },
  {
    id: "git-clone",
    category: "Git",
    title: "Clone a Repository",
    description: "Download a remote Git repository to your local machine.",
    tags: ["clone repo", "download repo", "git clone", "copy repository", "get repo"],
    template: "git clone {{url}} {{directory}}",
    params: [
      { label: "Repository URL", key: "url", default: "https://github.com/user/repo.git" },
      { label: "Target directory (optional)", key: "directory", default: "" }
    ],
    flags: [
      { label: "Shallow clone (--depth 1)", flag: "--depth 1", description: "Clone only the latest commit to save time and space.", default: false },
      { label: "Single branch (--single-branch)", flag: "--single-branch", description: "Clone only the default branch.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-status",
    category: "Git",
    title: "Check Repository Status",
    description: "Show the working tree status: staged, unstaged, and untracked changes.",
    tags: ["git status", "check changes", "what changed", "modified files", "repo status"],
    template: "git status",
    params: [],
    flags: [
      { label: "Short format (-s)", flag: "-s", description: "Show status in short, compact format.", default: false },
      { label: "Show branch (-b)", flag: "-b", description: "Show branch info in short format.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-add",
    category: "Git",
    title: "Stage Changes (git add)",
    description: "Add file changes to the staging area before committing.",
    tags: ["git add", "stage files", "add changes", "stage all", "track files"],
    template: "git add {{pathspec}}",
    params: [{ label: "Pathspec (file or .)", key: "pathspec", default: "." }],
    flags: [
      { label: "Patch mode (-p)", flag: "-p", description: "Interactively choose hunks to stage.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-commit",
    category: "Git",
    title: "Commit Staged Changes",
    description: "Record staged changes to the repository with a descriptive message.",
    tags: ["commit", "save changes", "git commit", "record changes", "snapshot"],
    template: "git commit -m \"{{message}}\"",
    params: [{ label: "Commit message", key: "message", default: "Describe your change" }],
    flags: [
      { label: "Stage tracked files (-a)", flag: "-a", description: "Automatically stage modified and deleted tracked files before committing.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-commit-amend",
    category: "Git",
    title: "Amend Last Commit",
    description: "Modify the most recent commit message or add staged changes to it.",
    tags: ["amend commit", "edit last commit", "change commit message", "fix commit"],
    template: "git commit --amend -m \"{{message}}\"",
    params: [{ label: "New commit message", key: "message", default: "Updated commit message" }],
    flags: [
      { label: "No edit (--no-edit)", flag: "--no-edit", description: "Keep the existing commit message.", default: false }
    ],
    warning: "Avoid amending commits that have already been pushed to a shared branch."
  },
  {
    id: "git-push",
    category: "Git",
    title: "Push Commits to Remote",
    description: "Upload local commits to a remote repository.",
    tags: ["git push", "push", "upload commits", "publish branch", "push to remote"],
    template: "git push {{remote}} {{branch}}",
    params: [
      { label: "Remote", key: "remote", default: "origin" },
      { label: "Branch", key: "branch", default: "main" }
    ],
    flags: [
      { label: "Set upstream (-u)", flag: "-u", description: "Set upstream tracking for the branch.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-push-force",
    category: "Git",
    title: "Force Push (with lease)",
    description: "Force-push local history to the remote, with a safety check against unexpected remote changes.",
    tags: ["force push", "git push force", "overwrite remote", "push -f"],
    template: "git push --force-with-lease {{remote}} {{branch}}",
    params: [
      { label: "Remote", key: "remote", default: "origin" },
      { label: "Branch", key: "branch", default: "main" }
    ],
    flags: [],
    warning: "DANGER: Force pushing rewrites remote history. Use only when you are sure and coordinate with your team."
  },
  {
    id: "git-pull",
    category: "Git",
    title: "Pull Latest Changes",
    description: "Fetch and integrate changes from a remote branch into your current branch.",
    tags: ["git pull", "pull", "update branch", "get latest", "sync remote"],
    template: "git pull {{remote}} {{branch}}",
    params: [
      { label: "Remote", key: "remote", default: "origin" },
      { label: "Branch", key: "branch", default: "main" }
    ],
    flags: [
      { label: "Rebase (--rebase)", flag: "--rebase", description: "Rebase local commits on top of fetched changes.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-fetch",
    category: "Git",
    title: "Fetch from Remote",
    description: "Download objects and refs from a remote without merging them.",
    tags: ["git fetch", "fetch", "download refs", "update remote tracking"],
    template: "git fetch {{remote}}",
    params: [{ label: "Remote", key: "remote", default: "origin" }],
    flags: [
      { label: "Prune (--prune)", flag: "--prune", description: "Remove remote-tracking refs that no longer exist.", default: true },
      { label: "All (--all)", flag: "--all", description: "Fetch from all remotes.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-branch-list",
    category: "Git",
    title: "List Branches",
    description: "List local and optionally remote branches.",
    tags: ["git branch", "list branches", "show branches", "branches"],
    template: "git branch",
    params: [],
    flags: [
      { label: "All (-a)", flag: "-a", description: "Show local and remote branches.", default: false },
      { label: "Verbose (-vv)", flag: "-vv", description: "Show tracking and last commit info.", default: true }
    ],
    warning: ""
  },
  {
    id: "git-switch-create",
    category: "Git",
    title: "Create and Switch to a New Branch",
    description: "Create a new branch and switch to it in one step.",
    tags: ["create branch", "new branch", "git switch", "switch branch", "make branch"],
    template: "git switch -c {{branch}}",
    params: [{ label: "New branch name", key: "branch", default: "feature/my-feature" }],
    flags: [],
    warning: ""
  },
  {
    id: "git-checkout",
    category: "Git",
    title: "Switch Branch (checkout)",
    description: "Switch to an existing branch or restore working tree files.",
    tags: ["git checkout", "switch branch", "change branch", "checkout branch"],
    template: "git checkout {{branch}}",
    params: [{ label: "Branch name", key: "branch", default: "main" }],
    flags: [],
    warning: ""
  },
  {
    id: "git-merge",
    category: "Git",
    title: "Merge a Branch",
    description: "Merge another branch into the current branch.",
    tags: ["git merge", "merge branch", "combine branches", "integrate branch"],
    template: "git merge {{branch}}",
    params: [{ label: "Branch to merge", key: "branch", default: "feature/my-feature" }],
    flags: [
      { label: "No fast-forward (--no-ff)", flag: "--no-ff", description: "Create a merge commit even if fast-forward is possible.", default: false }
    ],
    warning: "Resolve any merge conflicts carefully before committing."
  },
  {
    id: "git-rebase-interactive",
    category: "Git",
    title: "Interactive Rebase (Squash Commits)",
    description: "Rebase commits interactively to squash, reorder, or edit commit history.",
    tags: ["rebase", "squash commits", "interactive rebase", "clean history", "combine commits"],
    template: "git rebase -i {{base}}",
    params: [{ label: "Base (e.g. HEAD~3)", key: "base", default: "HEAD~3" }],
    flags: [],
    warning: "Rewriting history can cause issues on shared branches. Do not rebase commits others have based work on."
  },
  {
    id: "git-stash",
    category: "Git",
    title: "Stash Current Changes",
    description: "Temporarily shelve modified tracked files so you can work on something else.",
    tags: ["stash", "save changes", "shelf changes", "temporary save", "git stash"],
    template: "git stash push -m \"{{message}}\"",
    params: [{ label: "Stash message", key: "message", default: "WIP: quick save" }],
    flags: [
      { label: "Include untracked (-u)", flag: "-u", description: "Also stash untracked files.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-stash-pop",
    category: "Git",
    title: "Apply and Remove Latest Stash",
    description: "Reapply the most recently stashed changes and remove them from the stash list.",
    tags: ["stash pop", "restore stash", "apply stash", "get stashed changes"],
    template: "git stash pop",
    params: [],
    flags: [],
    warning: "Conflicts may occur if the working tree has diverged since the stash was created."
  },
  {
    id: "git-reset-soft",
    category: "Git",
    title: "Undo Last Commit (Keep Changes Staged)",
    description: "Move HEAD back by one commit but keep all changes staged for recommitting.",
    tags: ["undo commit", "reset soft", "uncommit", "take back commit", "soft reset", "undo last commit"],
    template: "git reset --soft {{target}}",
    params: [{ label: "Target (commit/relative ref)", key: "target", default: "HEAD~1" }],
    flags: [],
    warning: "This rewrites local history. Do not reset commits that others have already pulled unless coordinated."
  },
  {
    id: "git-reset-hard",
    category: "Git",
    title: "Hard Reset to a Commit",
    description: "Reset HEAD, index, and working tree to a specific commit. Discards local changes.",
    tags: ["reset hard", "discard changes", "reset to commit", "undo all changes", "hard reset"],
    template: "git reset --hard {{target}}",
    params: [{ label: "Target (commit/relative ref)", key: "target", default: "HEAD~1" }],
    flags: [],
    warning: "DANGER: This permanently discards uncommitted and committed changes after the target. Make sure you don't need them."
  },
  {
    id: "git-revert",
    category: "Git",
    title: "Revert a Commit (Safe Undo)",
    description: "Create a new commit that reverses the changes of a previous commit without rewriting history.",
    tags: ["revert", "undo commit safely", "reverse commit", "git revert"],
    template: "git revert {{commit}}",
    params: [{ label: "Commit hash or ref", key: "commit", default: "HEAD" }],
    flags: [
      { label: "No edit (--no-edit)", flag: "--no-edit", description: "Use the default revert commit message.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-log-graph",
    category: "Git",
    title: "View Commit History (Graph)",
    description: "Show a compact, visual commit history graph.",
    tags: ["git log", "commit history", "log graph", "history", "oneline graph"],
    template: "git log --oneline --graph --decorate --all",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "git-log-pickaxe",
    category: "Git",
    title: "Search Commits by Code Change (Pickaxe)",
    description: "Find commits that added or removed a specific string in the diff.",
    tags: ["search commits", "find commit", "git log search", "pickaxe", "who changed code", "find when added"],
    template: "git log -S \"{{query}}\" -- {{path}}",
    params: [
      { label: "String to search for", key: "query", default: "functionName" },
      { label: "Path (optional)", key: "path", default: "." }
    ],
    flags: [
      { label: "Show patches (-p)", flag: "-p", description: "Show the actual diff for each matching commit.", default: false },
      { label: "One line (--oneline)", flag: "--oneline", description: "Condense each commit to a single line.", default: true }
    ],
    warning: ""
  },
  {
    id: "git-diff",
    category: "Git",
    title: "Show Changes (git diff)",
    description: "View unstaged or staged differences in your working tree.",
    tags: ["git diff", "show changes", "what changed", "diff", "compare changes"],
    template: "git diff {{target}}",
    params: [{ label: "Target (optional: file/branch/commit)", key: "target", default: "" }],
    flags: [
      { label: "Staged (--staged)", flag: "--staged", description: "Show staged changes instead of unstaged.", default: false }
    ],
    warning: ""
  },
  {
    id: "git-remote-v",
    category: "Git",
    title: "List Remotes",
    description: "Show configured remote repositories and their URLs.",
    tags: ["git remote", "remotes", "remote url", "origin", "list remotes"],
    template: "git remote -v",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "git-tag",
    category: "Git",
    title: "Create a Tag",
    description: "Create a lightweight or annotated tag at the current commit.",
    tags: ["git tag", "create tag", "version tag", "release tag"],
    template: "git tag {{name}}",
    params: [{ label: "Tag name", key: "name", default: "v1.0.0" }],
    flags: [
      { label: "Annotated (-a)", flag: "-a", description: "Create an annotated tag.", default: false },
      { label: "Message (-m)", flag: "-m \"{{message}}\"", description: "Add a tag message (use with -a).", default: false }
    ],
    warning: ""
  },
  {
    id: "git-cherry-pick",
    category: "Git",
    title: "Cherry-pick a Commit",
    description: "Apply the changes from a specific commit onto the current branch.",
    tags: ["cherry pick", "apply commit", "pick commit", "git cherry-pick"],
    template: "git cherry-pick {{commit}}",
    params: [{ label: "Commit hash", key: "commit", default: "abc1234" }],
    flags: [],
    warning: "Conflicts may occur; resolve them and continue the cherry-pick."
  },
  // ==================== NETWORKING ====================
  {
    id: "net-ping",
    category: "Networking",
    title: "Ping a Host",
    description: "Send ICMP echo requests to test connectivity and latency to a host.",
    tags: ["ping", "check connection", "is host up", "network test", "latency", "connectivity"],
    template: "ping {{host}}",
    params: [{ label: "Host or IP", key: "host", default: "google.com" }],
    flags: [
      { label: "Limit count (-c 4)", flag: "-c 4", description: "Send only 4 packets then stop (Linux/macOS).", default: true },
      { label: "Windows count (-n 4)", flag: "-n 4", description: "Send only 4 packets then stop (Windows). Use instead of -c on Windows.", default: false }
    ],
    warning: ""
  },
  {
    id: "net-curl-get",
    category: "Networking",
    title: "HTTP GET Request (curl)",
    description: "Send an HTTP GET request to a URL and inspect the response.",
    tags: ["curl", "http request", "api request", "call api", "fetch url", "http get", "rest api"],
    template: "curl {{url}}",
    params: [{ label: "URL", key: "url", default: "https://api.example.com/health" }],
    flags: [
      { label: "Show headers (-i)", flag: "-i", description: "Include response headers in the output.", default: false },
      { label: "Verbose (-v)", flag: "-v", description: "Show detailed request/response debug info.", default: false },
      { label: "Follow redirects (-L)", flag: "-L", description: "Follow HTTP redirects.", default: true }
    ],
    warning: ""
  },
  {
    id: "net-curl-post-json",
    category: "Networking",
    title: "HTTP POST JSON (curl)",
    description: "Send a JSON POST request to an API endpoint.",
    tags: ["curl post", "post json", "api post", "send json", "http post"],
    template: "curl -X POST {{url}} -H \"Content-Type: application/json\" -d '{{json}}'",
    params: [
      { label: "URL", key: "url", default: "https://api.example.com/items" },
      { label: "JSON body", key: "json", default: "{\"name\":\"demo\"}" }
    ],
    flags: [
      { label: "Follow redirects (-L)", flag: "-L", description: "Follow HTTP redirects.", default: false },
      { label: "Verbose (-v)", flag: "-v", description: "Show detailed request/response debug info.", default: false }
    ],
    warning: "Do not paste secrets into commands that may be saved in shell history."
  },
  {
    id: "net-curl-download",
    category: "Networking",
    title: "Download a File (curl)",
    description: "Download a remote file and save it with its original name.",
    tags: ["download file", "curl download", "save file from url", "download url"],
    template: "curl -LO {{url}}",
    params: [{ label: "URL", key: "url", default: "https://example.com/file.zip" }],
    flags: [
      { label: "Follow redirects (-L)", flag: "-L", description: "Follow HTTP redirects.", default: true },
      { label: "Resume (-C -)", flag: "-C -", description: "Resume a partially downloaded file.", default: false }
    ],
    warning: "Only download files from sources you trust."
  },
  {
    id: "net-wget",
    category: "Networking",
    title: "Download a File (wget)",
    description: "Download files from the web using wget.",
    tags: ["wget", "download file", "download url", "fetch file"],
    template: "wget {{url}}",
    params: [{ label: "URL", key: "url", default: "https://example.com/file.zip" }],
    flags: [
      { label: "Output name (-O)", flag: "-O {{output}}", description: "Save to a specific filename.", default: false },
      { label: "Continue (-c)", flag: "-c", description: "Resume a partially downloaded file.", default: false }
    ],
    warning: "Only download files from sources you trust."
  },
  {
    id: "net-ssh",
    category: "Networking",
    title: "Connect to a Server via SSH",
    description: "Open a secure shell session to a remote machine.",
    tags: ["ssh", "remote login", "connect server", "secure shell", "remote server"],
    template: "ssh {{user}}@{{host}}",
    params: [
      { label: "Username", key: "user", default: "ubuntu" },
      { label: "Host or IP", key: "host", default: "192.168.1.10" }
    ],
    flags: [
      { label: "Custom port (-p)", flag: "-p {{port}}", description: "Connect using a specific port.", default: false },
      { label: "Identity file (-i)", flag: "-i {{keyfile}}", description: "Use a specific private key file.", default: false }
    ],
    warning: "Verify the host identity before connecting. Avoid password auth on production servers when possible."
  },
  {
    id: "net-scp-upload",
    category: "Networking",
    title: "Copy File to Remote (scp upload)",
    description: "Securely copy a local file to a remote server over SSH.",
    tags: ["scp", "upload file", "copy to server", "secure copy", "send file to server"],
    template: "scp {{local}} {{user}}@{{host}}:{{remote}}",
    params: [
      { label: "Local file", key: "local", default: "./build.zip" },
      { label: "Username", key: "user", default: "ubuntu" },
      { label: "Host", key: "host", default: "192.168.1.10" },
      { label: "Remote path", key: "remote", default: "/home/ubuntu/" }
    ],
    flags: [
      { label: "Recursive (-r)", flag: "-r", description: "Copy directories recursively.", default: false }
    ],
    warning: ""
  },
  {
    id: "net-scp-download",
    category: "Networking",
    title: "Copy File from Remote (scp download)",
    description: "Securely download a file from a remote server to your local machine.",
    tags: ["scp download", "download from server", "copy from server", "secure copy download"],
    template: "scp {{user}}@{{host}}:{{remote}} {{local}}",
    params: [
      { label: "Username", key: "user", default: "ubuntu" },
      { label: "Host", key: "host", default: "192.168.1.10" },
      { label: "Remote file", key: "remote", default: "/var/log/app.log" },
      { label: "Local destination", key: "local", default: "." }
    ],
    flags: [
      { label: "Recursive (-r)", flag: "-r", description: "Copy directories recursively.", default: false }
    ],
    warning: ""
  },
  {
    id: "net-ss-listen",
    category: "Networking",
    title: "Check Open/Listening Ports (ss)",
    description: "List listening sockets and the processes using them (modern replacement for netstat).",
    tags: ["open ports", "listening ports", "check port", "port in use", "ss", "netstat", "what is listening"],
    template: "ss -tulnp",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "net-lsof-port",
    category: "Networking",
    title: "Find Process Using a Port (lsof)",
    description: "Identify which process is listening on a specific port.",
    tags: ["lsof", "port in use", "find process on port", "who is using port", "kill port find"],
    template: "lsof -i :{{port}}",
    params: [{ label: "Port", key: "port", default: "3000" }],
    flags: [],
    warning: ""
  },
  {
    id: "net-fuser-kill-port",
    category: "Networking",
    title: "Kill Process Using a Port (fuser)",
    description: "Terminate the process that is using a specific TCP port.",
    tags: ["kill port", "free port", "fuser", "stop port", "port already in use fix"],
    template: "fuser -k {{port}}/tcp",
    params: [{ label: "Port", key: "port", default: "3000" }],
    flags: [],
    warning: "This will terminate the process using the port. Make sure it is safe to stop."
  },
  {
    id: "net-dig",
    category: "Networking",
    title: "DNS Lookup (dig)",
    description: "Query DNS records for a domain name to troubleshoot name resolution.",
    tags: ["dns", "dig", "domain lookup", "dns records", "resolve domain", "check dns"],
    template: "dig {{domain}} {{record}}",
    params: [
      { label: "Domain", key: "domain", default: "example.com" },
      { label: "Record type", key: "record", default: "A" }
    ],
    flags: [
      { label: "Short output (+short)", flag: "+short", description: "Show a concise answer only.", default: false }
    ],
    warning: ""
  },
  {
    id: "net-nslookup",
    category: "Networking",
    title: "DNS Lookup (nslookup)",
    description: "Query DNS servers for domain name resolution information.",
    tags: ["nslookup", "dns lookup", "resolve domain", "dns query"],
    template: "nslookup {{domain}}",
    params: [{ label: "Domain", key: "domain", default: "example.com" }],
    flags: [],
    warning: ""
  },
  {
    id: "net-traceroute",
    category: "Networking",
    title: "Trace Route to Host (traceroute)",
    description: "Show the network path packets take to reach a host.",
    tags: ["traceroute", "trace route", "network path", "latency hops", "tracert"],
    template: "traceroute {{host}}",
    params: [{ label: "Host or IP", key: "host", default: "google.com" }],
    flags: [],
    warning: ""
  },
  {
    id: "net-ip-addr",
    category: "Networking",
    title: "Show IP Addresses (ip addr)",
    description: "Display network interfaces and their IP addresses on Linux.",
    tags: ["ip address", "ip addr", "network interfaces", "linux ip", "ifconfig alternative"],
    template: "ip addr show",
    params: [],
    flags: [],
    warning: ""
  },
  {
    id: "net-ufw-allow",
    category: "Networking",
    title: "Allow a Port Through Firewall (ufw)",
    description: "Allow incoming traffic on a specific port using UFW on Ubuntu/Debian.",
    tags: ["ufw", "firewall", "open port firewall", "allow port", "ubuntu firewall"],
    template: "sudo ufw allow {{port}}/{{protocol}}",
    params: [
      { label: "Port", key: "port", default: "22" },
      { label: "Protocol (tcp/udp)", key: "protocol", default: "tcp" }
    ],
    flags: [],
    warning: "Opening firewall ports exposes services to the network. Only allow what you need."
  },
  {
    id: "net-nc-test-port",
    category: "Networking",
    title: "Test TCP Port Connectivity (nc)",
    description: "Check whether a remote host/port is accepting TCP connections.",
    tags: ["nc", "netcat", "test port", "check port open", "tcp test", "port connectivity"],
    template: "nc -zv {{host}} {{port}}",
    params: [
      { label: "Host", key: "host", default: "127.0.0.1" },
      { label: "Port", key: "port", default: "443" }
    ],
    flags: [],
    warning: ""
  },
  // ==================== DOCKER ====================
  {
    id: "docker-ps",
    category: "Docker",
    title: "List Docker Containers",
    description: "Show running Docker containers and optionally all containers.",
    tags: ["docker ps", "list containers", "running containers", "docker containers", "show containers"],
    template: "docker ps",
    params: [],
    flags: [
      { label: "All containers (-a)", flag: "-a", description: "Show all containers including stopped ones.", default: false },
      { label: "Show size (-s)", flag: "-s", description: "Display total file sizes.", default: false },
      { label: "Quiet IDs only (-q)", flag: "-q", description: "Only display container IDs.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-run",
    category: "Docker",
    title: "Run a Docker Container",
    description: "Create and start a new container from an image.",
    tags: ["docker run", "start container", "run container", "launch container", "docker start image"],
    template: "docker run {{image}}",
    params: [
      { label: "Image name", key: "image", default: "nginx:latest" },
      { label: "Container name (optional)", key: "name", default: "my-container" },
      { label: "Port mapping (host:container)", key: "ports", default: "8080:80" }
    ],
    flags: [
      { label: "Detached (-d)", flag: "-d", description: "Run container in the background.", default: true },
      { label: "Name (--name)", flag: "--name {{name}}", description: "Assign a name to the container.", default: true },
      { label: "Publish port (-p)", flag: "-p {{ports}}", description: "Map a host port to a container port.", default: true },
      { label: "Remove on exit (--rm)", flag: "--rm", description: "Automatically remove the container when it exits.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-exec",
    category: "Docker",
    title: "Exec into a Running Container",
    description: "Run an interactive command inside a running container.",
    tags: ["docker exec", "enter container", "shell into container", "exec bash", "container terminal"],
    template: "docker exec -it {{container}} {{command}}",
    params: [
      { label: "Container name or ID", key: "container", default: "my-container" },
      { label: "Command", key: "command", default: "/bin/sh" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "docker-build",
    category: "Docker",
    title: "Build a Docker Image",
    description: "Build a Docker image from a Dockerfile in the given context directory.",
    tags: ["docker build", "build image", "create image", "dockerfile build", "build container image"],
    template: "docker build -t {{tag}} {{context}}",
    params: [
      { label: "Image tag (name:version)", key: "tag", default: "my-app:latest" },
      { label: "Build context path", key: "context", default: "." }
    ],
    flags: [
      { label: "No cache (--no-cache)", flag: "--no-cache", description: "Do not use cache when building the image.", default: false },
      { label: "Pull latest base (--pull)", flag: "--pull", description: "Always attempt to pull a newer version of the base image.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-logs",
    category: "Docker",
    title: "View Container Logs",
    description: "Fetch and follow logs from a running or stopped container.",
    tags: ["docker logs", "container logs", "view logs", "see logs", "container output"],
    template: "docker logs {{container}}",
    params: [{ label: "Container name or ID", key: "container", default: "my-container" }],
    flags: [
      { label: "Follow (-f)", flag: "-f", description: "Stream logs in real time.", default: false },
      { label: "Tail last N (--tail)", flag: "--tail {{lines}}", description: "Show only the last N lines.", default: true },
      { label: "Timestamps (-t)", flag: "-t", description: "Show timestamps for each log line.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-stop",
    category: "Docker",
    title: "Stop a Container",
    description: "Gracefully stop a running container.",
    tags: ["docker stop", "stop container", "halt container"],
    template: "docker stop {{container}}",
    params: [{ label: "Container name or ID", key: "container", default: "my-container" }],
    flags: [],
    warning: ""
  },
  {
    id: "docker-start",
    category: "Docker",
    title: "Start a Container",
    description: "Start one or more stopped containers.",
    tags: ["docker start", "start container", "run stopped container"],
    template: "docker start {{container}}",
    params: [{ label: "Container name or ID", key: "container", default: "my-container" }],
    flags: [
      { label: "Attach (-a)", flag: "-a", description: "Attach STDOUT/STDERR and forward signals.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-restart",
    category: "Docker",
    title: "Restart a Container",
    description: "Restart a running or stopped container.",
    tags: ["docker restart", "restart container", "reboot container"],
    template: "docker restart {{container}}",
    params: [{ label: "Container name or ID", key: "container", default: "my-container" }],
    flags: [],
    warning: ""
  },
  {
    id: "docker-rm",
    category: "Docker",
    title: "Remove a Container",
    description: "Delete one or more stopped containers.",
    tags: ["docker rm", "remove container", "delete container"],
    template: "docker rm {{container}}",
    params: [{ label: "Container name or ID", key: "container", default: "my-container" }],
    flags: [
      { label: "Force (-f)", flag: "-f", description: "Force remove a running container.", default: false },
      { label: "Remove volumes (-v)", flag: "-v", description: "Remove anonymous volumes associated with the container.", default: false }
    ],
    warning: "Removing a container deletes its writable layer. Make sure you don't need its data."
  },
  {
    id: "docker-rmi",
    category: "Docker",
    title: "Remove a Docker Image",
    description: "Delete one or more images from local storage.",
    tags: ["docker rmi", "remove image", "delete image", "clean image"],
    template: "docker rmi {{image}}",
    params: [{ label: "Image name or ID", key: "image", default: "my-app:latest" }],
    flags: [
      { label: "Force (-f)", flag: "-f", description: "Force removal of the image.", default: false }
    ],
    warning: "Removing images cannot be undone locally; you may need to pull/build again."
  },
  {
    id: "docker-images",
    category: "Docker",
    title: "List Docker Images",
    description: "Show locally available Docker images.",
    tags: ["docker images", "list images", "local images", "image list"],
    template: "docker images",
    params: [],
    flags: [
      { label: "All (-a)", flag: "-a", description: "Show all images (including intermediate).", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-pull",
    category: "Docker",
    title: "Pull a Docker Image",
    description: "Download an image from a registry.",
    tags: ["docker pull", "download image", "pull image", "fetch image"],
    template: "docker pull {{image}}",
    params: [{ label: "Image name", key: "image", default: "nginx:latest" }],
    flags: [],
    warning: ""
  },
  {
    id: "docker-compose-up",
    category: "Docker",
    title: "Start Services (Docker Compose)",
    description: "Create and start containers defined in a docker-compose file.",
    tags: ["docker compose up", "compose up", "start stack", "docker-compose up", "start services"],
    template: "docker compose up",
    params: [],
    flags: [
      { label: "Detached (-d)", flag: "-d", description: "Run containers in the background.", default: true },
      { label: "Build (--build)", flag: "--build", description: "Build images before starting containers.", default: false }
    ],
    warning: ""
  },
  {
    id: "docker-compose-down",
    category: "Docker",
    title: "Stop Services (Docker Compose)",
    description: "Stop and remove containers, networks created by docker compose up.",
    tags: ["docker compose down", "compose down", "stop stack", "docker-compose down", "remove services"],
    template: "docker compose down",
    params: [],
    flags: [
      { label: "Remove volumes (-v)", flag: "-v", description: "Remove named and anonymous volumes.", default: false }
    ],
    warning: "Using -v removes volumes and can delete persistent data."
  },
  {
    id: "docker-system-prune",
    category: "Docker",
    title: "Prune Docker System (Cleanup)",
    description: "Remove unused containers, networks, images, and optionally volumes to free disk space.",
    tags: ["docker cleanup", "docker prune", "free disk space", "remove unused docker", "clean docker"],
    template: "docker system prune",
    params: [],
    flags: [
      { label: "All unused images (-a)", flag: "-a", description: "Remove all unused images, not just dangling ones.", default: true },
      { label: "Include volumes (--volumes)", flag: "--volumes", description: "Also prune unused volumes (DATA LOSS risk).", default: false },
      { label: "Skip confirmation (-f)", flag: "-f", description: "Do not prompt for confirmation.", default: false }
    ],
    warning: "DANGER: This can permanently delete unused images, containers, networks, and (with --volumes) data volumes. Review before running."
  },
  // ==================== SQL ====================
  {
    id: "sql-select",
    category: "SQL",
    title: "Select Rows (Read Data)",
    description: "Query rows from a table with optional filtering, ordering, and limiting.",
    tags: ["select", "read data", "query table", "get rows", "sql select", "fetch data"],
    template: "SELECT {{columns}} FROM {{table}} WHERE {{condition}} ORDER BY {{order}} LIMIT {{limit}};",
    params: [
      { label: "Columns", key: "columns", default: "*" },
      { label: "Table", key: "table", default: "users" },
      { label: "Condition", key: "condition", default: "is_active = 1" },
      { label: "Order by", key: "order", default: "created_at DESC" },
      { label: "Limit", key: "limit", default: "10" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-inner-join",
    category: "SQL",
    title: "INNER JOIN Two Tables",
    description: "Return rows that have matching values in both tables.",
    tags: ["join", "inner join", "combine tables", "sql join", "match rows"],
    template: "SELECT {{columns}} FROM {{table1}} INNER JOIN {{table2}} ON {{on_condition}} WHERE {{condition}};",
    params: [
      { label: "Columns", key: "columns", default: "u.id, u.name, o.total" },
      { label: "Table 1", key: "table1", default: "users u" },
      { label: "Table 2", key: "table2", default: "orders o" },
      { label: "ON condition", key: "on_condition", default: "u.id = o.user_id" },
      { label: "WHERE condition", key: "condition", default: "o.total > 100" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-left-join",
    category: "SQL",
    title: "LEFT JOIN Two Tables",
    description: "Return all rows from the left table and matching rows from the right table.",
    tags: ["left join", "join", "include missing matches", "sql left join"],
    template: "SELECT {{columns}} FROM {{table1}} LEFT JOIN {{table2}} ON {{on_condition}};",
    params: [
      { label: "Columns", key: "columns", default: "u.id, u.name, o.id AS order_id" },
      { label: "Table 1 (left)", key: "table1", default: "users u" },
      { label: "Table 2 (right)", key: "table2", default: "orders o" },
      { label: "ON condition", key: "on_condition", default: "u.id = o.user_id" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-group-by-having",
    category: "SQL",
    title: "Group and Filter Aggregates (GROUP BY / HAVING)",
    description: "Aggregate rows by a column and filter groups using HAVING.",
    tags: ["group by", "having", "aggregate", "count", "sum", "sql group", "group data", "report"],
    template: "SELECT {{group_column}}, {{aggregate}} AS {{alias}} FROM {{table}} GROUP BY {{group_column}} HAVING {{having_condition}} ORDER BY {{alias}} DESC;",
    params: [
      { label: "Group column", key: "group_column", default: "department" },
      { label: "Aggregate expression", key: "aggregate", default: "COUNT(*)" },
      { label: "Alias", key: "alias", default: "total" },
      { label: "Table", key: "table", default: "employees" },
      { label: "HAVING condition", key: "having_condition", default: "COUNT(*) > 5" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-insert",
    category: "SQL",
    title: "Insert a Row",
    description: "Insert a new record into a table.",
    tags: ["insert", "add row", "create record", "sql insert", "add data", "new row"],
    template: "INSERT INTO {{table}} ({{columns}}) VALUES ({{values}});",
    params: [
      { label: "Table", key: "table", default: "users" },
      { label: "Columns", key: "columns", default: "name, email" },
      { label: "Values", key: "values", default: "'Ada Lovelace', 'ada@example.com'" }
    ],
    flags: [
      { label: "Return inserted row (RETURNING *)", flag: "RETURNING *", description: "Return the inserted row (PostgreSQL).", default: false }
    ],
    warning: "Ensure values are properly sanitized/parameterized in application code to prevent SQL injection."
  },
  {
    id: "sql-update",
    category: "SQL",
    title: "Update Rows",
    description: "Update existing rows in a table that match a condition.",
    tags: ["update", "modify row", "edit data", "sql update", "change data"],
    template: "UPDATE {{table}} SET {{assignments}} WHERE {{condition}};",
    params: [
      { label: "Table", key: "table", default: "users" },
      { label: "Assignments", key: "assignments", default: "name = 'Grace Hopper'" },
      { label: "Condition", key: "condition", default: "id = 1" }
    ],
    flags: [],
    warning: "WARNING: Omitting or miswriting the WHERE clause can update EVERY row in the table. Always verify your condition first."
  },
  {
    id: "sql-delete",
    category: "SQL",
    title: "Delete Rows",
    description: "Delete rows from a table that match a condition.",
    tags: ["delete", "remove row", "delete data", "sql delete", "remove record"],
    template: "DELETE FROM {{table}} WHERE {{condition}};",
    params: [
      { label: "Table", key: "table", default: "users" },
      { label: "Condition", key: "condition", default: "id = 1" }
    ],
    flags: [],
    warning: "DANGER: DELETE without a WHERE clause removes ALL rows from the table. Always double-check the condition."
  },
  {
    id: "sql-create-table",
    category: "SQL",
    title: "Create a Table",
    description: "Create a new table with column definitions.",
    tags: ["create table", "new table", "schema", "sql create", "ddl"],
    template: "CREATE TABLE {{table}} (\n  {{columns}}\n);",
    params: [
      { label: "Table name", key: "table", default: "users" },
      { label: "Columns definition", key: "columns", default: "id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE, created_at TIMESTAMP DEFAULT NOW()" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-alter-table-add-column",
    category: "SQL",
    title: "Add a Column (ALTER TABLE)",
    description: "Add a new column to an existing table.",
    tags: ["alter table", "add column", "modify schema", "sql alter", "new column"],
    template: "ALTER TABLE {{table}} ADD COLUMN {{column_def}};",
    params: [
      { label: "Table name", key: "table", default: "users" },
      { label: "Column definition", key: "column_def", default: "is_active BOOLEAN DEFAULT TRUE" }
    ],
    flags: [],
    warning: "Schema changes can affect application behavior. Test in a non-production environment first."
  },
  {
    id: "sql-create-index",
    category: "SQL",
    title: "Create an Index",
    description: "Create an index to speed up queries on a column.",
    tags: ["index", "create index", "performance", "speed up query", "sql index"],
    template: "CREATE INDEX {{index_name}} ON {{table}} ({{columns}});",
    params: [
      { label: "Index name", key: "index_name", default: "idx_users_email" },
      { label: "Table", key: "table", default: "users" },
      { label: "Column(s)", key: "columns", default: "email" }
    ],
    flags: [
      { label: "Unique (UNIQUE)", flag: "UNIQUE", description: "Enforce uniqueness on the indexed column(s). (Add manually before INDEX.)", default: false }
    ],
    warning: ""
  },
  {
    id: "sql-drop-table",
    category: "SQL",
    title: "Drop a Table",
    description: "Permanently remove a table and its data.",
    tags: ["drop table", "delete table", "remove table", "sql drop", "destroy table"],
    template: "DROP TABLE {{table}};",
    params: [{ label: "Table name", key: "table", default: "old_table" }],
    flags: [
      { label: "If exists (IF EXISTS)", flag: "IF EXISTS", description: "Avoid error if the table does not exist. (Insert manually.)", default: false }
    ],
    warning: "DANGER: DROP TABLE permanently deletes the table and all its data. This cannot be undone."
  },
  {
    id: "sql-explain-analyze",
    category: "SQL",
    title: "Analyze Query Performance (EXPLAIN ANALYZE)",
    description: "Show the execution plan and actual runtime of a query to diagnose performance.",
    tags: ["explain", "analyze query", "query plan", "performance", "slow query", "optimize query"],
    template: "EXPLAIN ANALYZE {{query}};",
    params: [{ label: "Query", key: "query", default: "SELECT * FROM users WHERE email = 'ada@example.com'" }],
    flags: [],
    warning: "EXPLAIN ANALYZE actually executes the query. Avoid running it on destructive statements in production."
  }
  // --- SQL Additions ---
  {
    id: "sql-explain-analyze",
    category: "SQL",
    title: "Analyze Query Execution Plan",
    description: "Inspect how the database executes a SELECT query and identify slow table scans or missing indexes.",
    tags: ["explain query", "slow query", "query performance", "execution plan", "optimize sql", "index check"],
    template: "EXPLAIN ANALYZE SELECT {{columns}} FROM {{table}} WHERE {{condition}};",
    params: [
      { label: "Columns", key: "columns", default: "*" },
      { label: "Table name", key: "table", default: "users" },
      { label: "WHERE condition", key: "condition", default: "status = 'active'" }
    ],
    flags: [],
    warning: "EXPLAIN ANALYZE actually executes the query. Avoid running it on UPDATE/DELETE queries outside a transaction."
  },
  {
    id: "sql-find-duplicates",
    category: "SQL",
    title: "Find Duplicate Rows",
    description: "Group records by a column and return values that appear more than once.",
    tags: ["find duplicates", "duplicate records", "count duplicates", "group by having", "sql duplicates"],
    template: "SELECT {{column}}, COUNT(*) AS count FROM {{table}} GROUP BY {{column}} HAVING COUNT(*) > 1;",
    params: [
      { label: "Column to check", key: "column", default: "email" },
      { label: "Table name", key: "table", default: "users" }
    ],
    flags: [],
    warning: ""
  },
  {
    id: "sql-create-index",
    category: "SQL",
    title: "Create an Index on a Column",
    description: "Speed up SELECT lookups and JOINs by creating an index on a table column.",
    tags: ["create index", "add index", "speed up query", "sql index", "optimize table"],
    template: "CREATE INDEX {{index_name}} ON {{table}} ({{column}});",
    params: [
      { label: "Index name", key: "index_name", default: "idx_users_email" },
      { label: "Table name", key: "table", default: "users" },
      { label: "Column(s)", key: "column", default: "email" }
    ],
    flags: [
      { label: "Unique index (UNIQUE)", flag: "UNIQUE", description: "Enforce unique values in the indexed column.", default: false }
    ],
    warning: ""
  },

  // --- Git Addition ---
  {
    id: "git-undo-last-commit-soft",
    category: "Git",
    title: "Undo Last Commit (Keep Changes Staged)",
    description: "Move HEAD back by N commits while keeping all modified files staged.",
    tags: ["undo commit", "uncommit", "reset soft", "fix last commit", "git reset head"],
    template: "git reset --soft HEAD~{{count}}",
    params: [
      { label: "Commits to undo", key: "count", default: "1" }
    ],
    flags: [],
    warning: ""
  },

  // --- Docker Addition ---
  {
    id: "docker-exec-shell",
    category: "Docker",
    title: "Open Interactive Shell in Container",
    description: "Start an interactive terminal session inside a running Docker container.",
    tags: ["enter container", "docker bash", "docker sh", "shell into container", "docker exec"],
    template: "docker exec -it {{container}} {{shell}}",
    params: [
      { label: "Container name or ID", key: "container", default: "my-container" },
      { label: "Shell binary", key: "shell", default: "/bin/sh" }
    ],
    flags: [
      { label: "Run as root (-u 0)", flag: "-u 0", description: "Execute the shell session as the root user.", default: false }
    ],
    warning: ""
  },

  // --- Linux Addition ---
  {
    id: "linux-tar-extract",
    category: "Linux",
    title: "Extract a .tar.gz Archive",
    description: "Extract compressed tar archives into a target directory.",
    tags: ["extract tar", "untar", "unzip tar.gz", "decompress archive", "tar -xzf"],
    template: "tar -xzf {{archive}} -C {{destination}}",
    params: [
      { label: "Archive file", key: "archive", default: "backup.tar.gz" },
      { label: "Destination folder", key: "destination", default: "." }
    ],
    flags: [
      { label: "Verbose (-v)", flag: "-v", description: "List each file as it is extracted.", default: false }
    ],
    warning: ""
  }

];
