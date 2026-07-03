@echo off
set "PATH=C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin;%PATH%"
cd /d "C:\Users\touri\Documents\Codex\2026-07-03\github"
"C:\Users\touri\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\pnpm.cmd" start --hostname 127.0.0.1 --port 3000 > "C:\Users\touri\Documents\Codex\2026-07-03\github\work\dev-server.log" 2> "C:\Users\touri\Documents\Codex\2026-07-03\github\work\dev-server.err"
