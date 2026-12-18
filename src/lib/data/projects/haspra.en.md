# Why I Built It

Connecting cloud AI models like **Gemini Web** to local code repositories usually forces an awkward tradeoff: keep copying files manually into a chat box, or expose an overly permissive local shell to the internet. At the same time, local CLIs and IDEs still need direct, low-friction access to approved workspaces without jumping through browser auth flows.

I built **Haspra** as a free, open-source (Apache License 2.0) cross-OS local MCP daemon for Windows, Linux, and macOS written in **.NET 10**. The goal is straightforward: bridge cloud AI clients via Remote MCP and OAuth 2.1 alongside local CLIs and IDEs via Static Bearer PAT to explicitly allowlisted repositories, without ever exposing an open shell or putting a local control panel on the public internet.

# Architecture and Security Tradeoffs

Haspra enforces its core trust boundary by splitting Kestrel traffic across two isolated ports. Only port `:5100` is meant to sit behind Cloudflare Tunnel, Caddy, or Nginx, with a strict route allowlist (`/mcp`, `/healthz`, `/.well-known/oauth-*`, `/oauth/*`) and per-IP auth failure rate limiting. Port `:5101` binds strictly to loopback for the Embedded Admin UI and Approval Queue, running with zero CORS, per-boot CSRF nonces, strict CSP, zero external HTTP URLs, and native desktop notifications.

Every incoming tool call must clear five fail-closed security gates before touching disk:

- Dual-auth verification using `FixedTimeEquals`, paired with a global `Pause All Calls` kill switch.
- Canonical path boundary validation blocking symlinks, Windows ADS and 8.3 short names, `.git/**` paths, and a secret denylist, wired into the `sdlc-guardrails.mjs` tri-layout bridge.
- A Loop Breaker that halts execution after more than 10 mutations within 60 seconds or 3 consecutive failures.
- A local Approval Queue with unified diff preview, a 75-second timeout, 10-second MCP heartbeats to keep remote sessions alive, and Safe Mode protecting build and manifest files.
- Atomic, TOCTOU-checked file writes with every decision recorded to SQLite WAL audit logs.

# Real-World Hardening Through v1.0

Getting the MCP transport working was only the start. Running Haspra daily across Windows, Linux, and macOS surfaced sharp OS-level edge cases on the road to `v1.0.0`:

- In `v0.4.9`, Windows packaging moved off a self-extracting single-file binary hidden behind `conhost.exe` to an AV-clean unpacked multi-file bundle with zero `%TEMP%` extraction. The CLI (`haspra.exe`) now pairs with a native WinExe background host (`haspraw.exe`) that spawns no console window and shuts down cleanly through `EventWaitHandle`.
- Cross-OS background service registration turned out to be picky about file encodings. Windows Task Scheduler requires UTF-16LE XML so imports do not break silently, while macOS LaunchAgent expects clean UTF-8 `.plist` files.
- The `haspra update` self-updater enforces SHA-256 checksum verification along with manual redirect validation and header stripping whenever downloads hop across hosts.

# Open-Source v1.0.0 Release and DX

Version `v1.0.0` is now open-source under the Apache License 2.0 so anyone can run and audit the security gates locally. Installation takes a single command via `install.ps1` on Windows or `install.sh` on Linux and macOS, followed by the interactive `haspra setup` wizard and `haspra service` lifecycle commands.

To let developers inspect the security model before installing the daemon, I also built a bilingual SvelteKit 2 documentation site with a live interactive sandbox demo at [kevinap29.github.io/haspra](https://kevinap29.github.io/haspra/). Full source code and cross-OS release binaries live at [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra).
