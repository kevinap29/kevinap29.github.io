---
title: 'Shipping Haspra v1.0: An Open-Source Cross-OS Local MCP Daemon with Dual-Port Isolation and 5 Security Gates'
---

Shipped **Haspra v1.0.0** as an open-source (Apache License 2.0) project at [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra). It is a self-contained **.NET 10** cross-OS local workspace MCP daemon (Windows, Linux, macOS) that lets cloud AI clients like **Gemini Web** (via Remote MCP and OAuth 2.1) or local CLIs and IDEs (via Static Bearer PAT) work against explicitly allowlisted local repositories.

The design started from one trust boundary: I wanted cloud models to read code and propose edits without handing over an open shell or putting a local admin panel on the public internet. Kestrel splits traffic across two ports to enforce that boundary. Only `:5100` ever sits behind Cloudflare Tunnel, Caddy, or Nginx, locked down to `/mcp`, `/healthz`, `/.well-known/oauth-*`, and `/oauth/*` with IP-based auth failure rate limiting. Port `:5101` stays strictly on loopback for the Embedded Admin UI and Approval Queue, with zero CORS, per-boot CSRF nonces, strict CSP, zero external HTTP URLs, and native desktop notifications.

Every incoming tool call then walks through five fail-closed security gates:

- Dual-auth verification using `FixedTimeEquals`, paired with a global `Pause All Calls` kill switch.
- Canonical path boundary checks blocking symlinks, Windows ADS/8.3 names, `.git/**` paths, and a hard secret denylist, bridged to `sdlc-guardrails.mjs`.
- A Loop Breaker that trips after more than 10 mutations in 60 seconds or 3 consecutive failures.
- A local Approval Queue with unified diff preview and a 75-second timeout, keeping remote sessions alive with 10-second MCP heartbeats.
- Atomic, TOCTOU-checked file writes logged to SQLite WAL.

The sharpest real-world lesson on the road to `v1.0.0` came from Windows packaging back in `v0.4.9`. Earlier builds shipped a single-file binary that extracted into `%TEMP%` behind a hidden `conhost.exe` task, which tripped Windows AV heuristics and occasionally left orphaned daemon processes across restarts. Windows builds now ship as an unpacked multi-file bundle pairing `haspra.exe` (CLI) with a native WinExe background host (`haspraw.exe`) that spawns no console window and shuts down cleanly via `EventWaitHandle`.

For the public `v1.0.0` Apache License 2.0 release, the developer experience suite rounds out the daemon with 1-liner installers (`install.ps1` and `install.sh`), interactive `haspra setup`, `haspra service` lifecycle management, SHA-256 verified `haspra update`, and a polished Embedded Admin UI on `:5101`. Bilingual docs with an interactive browser demo are live at [kevinap29.github.io/haspra](https://kevinap29.github.io/haspra/), and the source code is public at [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra).
