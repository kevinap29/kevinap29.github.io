# Why I Built It

Keeping work folders synced across Google Drive, a local SMB NAS, and external USB drives on Windows turns messy fast. Two annoyances kept repeating: gigabytes of `node_modules/`, `bin/`, and `obj/` sneaking into uploads whenever I forgot a manual ignore rule, and bloated sync clients that force third-party cloud accounts or phone home with telemetry.

I built **Sievra** as a free, open-source (GPL-3.0), local-first Windows desktop app. The goal is plain: one clean app to browse local folders and manage one-way (`copy` or `mirror`) and two-way (`bisync`) sync jobs across multiple destinations without getting in the way.

# Architecture and Tradeoffs

Sievra runs on **.NET 10 MAUI Blazor Hybrid (Unpackaged)** with offline-compiled Tailwind CSS. Instead of building a custom file-transfer engine from scratch and chasing network or filesystem edge cases forever, I wrapped `rclone rcd` as an isolated local sidecar.

On every launch, Sievra starts a bundled, SHA-256-verified `rclone.exe` on a random localhost port with per-session Basic Auth (`RCLONE_RC_USER` and `RCLONE_RC_PASS`). The sidecar lives inside a Windows Job Object so it exits cleanly with the app and never leaves orphaned processes behind. At rest, `rclone.conf` is encrypted with Windows DPAPI.

For filtering, Sievra scans root and nested ignore files (`.gitignore`, `.dockerignore`, `.eslintignore`, `.prettierignore`, `.npmignore`, `.gdignore`), merges them with dev presets and custom rules, and translates the result into `rclone` filter syntax. There is a live path tester right in the UI, plus a SHA-256 filter-hash guard so edited rules cannot silently break a `--resync` baseline.

Before `mirror` or `--resync` touches any file, a Dry-Run Preview (`--dry-run`) modal lists the exact copies, updates, and deletes up front. When two-way sync runs into a clash, the `/conflicts` screen surfaces `.conflict1` and `.conflict2` files so you can pick the winner deliberately.

# Real Issues Fixed Through v1.0.5

Shipping `v1.0.0` was the straightforward part. Running Sievra against real daily repos between `v1.0.1` and `v1.0.5` turned up sharper edge cases:

- Firing two `bisync` jobs at the same time crashed `rclone rcd`. In `v1.0.5`, I moved `bisync` behind a dedicated lock (`_bisyncExecutionLock`) while keeping `MaxConcurrentJobs = 2` for one-way and mixed runs, and bumped the bundled `rclone` binary to `v1.71.0` where `bisync` graduated from beta.
- When the sidecar died mid-run, leftover `*.lck` files in `bisync-workdir` blocked the next sync for 15 minutes with `prior lock file found`. `RcloneDaemonService` now waits for the process to exit and clears orphaned `*.lck` files safely (skipping symlinks and keeping `.lst` baselines intact) before the watchdog restarts `rclone rcd`.
- Validation across pair setup and remote folder browsing was tightened to reject path traversal (`..`), rooted drive letters, UNC paths (`\\server\share`), and overlapping local folder pairs.

# Daily Driver Polish and Packaging

To stay practical when left running all day on Windows, Sievra handles single-instance locking, System Tray controls (`Open`, `Pause All`, `Preferences`, `Quit`) with conflict and error notifications, `--autostart`, Sleep/Resume watchdog grace periods, and scrubbed rolling logs.

Releases are automated through GitHub Actions with Velopack, shipping `Sievra-win-Setup.exe`, a portable `.zip`, and in-app delta updates that shut down the sidecar cleanly before restarting. Source code and releases are on [github.com/kevinap29/sievra](https://github.com/kevinap29/sievra).
