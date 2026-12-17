---
title: 'Building Haspra: A Cross-OS Local Workspace MCP Daemon with Dual-Port Isolation and 5 Security Gates'
---

I have been building **Haspra**, a self-contained **.NET 10** cross-OS local workspace MCP daemon (Windows, Linux, macOS) that lets cloud AI clients like **Gemini Web** (via Remote MCP and OAuth 2.1) or local CLIs and IDEs (via Static Bearer PAT) work against explicitly allowlisted local repositories.

The design started from one trust boundary: I wanted cloud models to read code and propose edits without handing over an open shell or putting a local admin panel on the public internet. Kestrel splits traffic across two ports to enforce that boundary. Only `:5100` ever sits behind Cloudflare Tunnel, Caddy, or Nginx, locked down to `/mcp`, `/healthz`, `/.well-known/oauth-*`, and `/oauth/*` with IP-based auth failure rate limiting. Port `:5101` stays strictly on loopback for the Admin Dashboard and Approval Queue, with zero CORS, per-boot CSRF nonces, strict CSP, and native desktop notifications.

Every incoming tool call then walks through five fail-closed security gates:

- Dual-auth verification using `FixedTimeEquals`, paired with a global `Pause All Calls` kill switch.
- Canonical path boundary checks blocking symlinks, Windows ADS/8.3 names, `.git/**` paths, and a hard secret denylist, bridged to `sdlc-guardrails.mjs`.
- A Loop Breaker that trips after more than 10 mutations in 60 seconds or 3 consecutive failures.
- A local Approval Queue with unified diff preview and a 75-second timeout, keeping remote sessions alive with 10-second MCP heartbeats.
- Atomic, TOCTOU-checked file writes logged to SQLite WAL.

The sharpest real-world lesson came from Windows packaging in `v0.4.9`. Earlier builds shipped a single-file binary that extracted into `%TEMP%` behind a hidden `conhost.exe` task, which tripped Windows AV heuristics and occasionally left orphaned daemon processes across restarts. In `v0.4.9`, I moved Windows builds to an unpacked multi-file bundle pairing `haspra.exe` (CLI) with a native WinExe background host (`haspraw.exe`) that spawns no console window and shuts down cleanly via `EventWaitHandle`.

Haspra stays in a private repo (`v0.4.9`) for now while I keep testing it across daily Windows and Linux VPS workflows.
