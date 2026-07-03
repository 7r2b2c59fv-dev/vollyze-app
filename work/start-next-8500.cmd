@echo off
set "PATH=C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin;%PATH%"
cd /d "C:\Users\touri\Documents\Codex\2026-07-03\github"
"C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\pnpm.cmd" start --hostname 0.0.0.0 --port 8500
