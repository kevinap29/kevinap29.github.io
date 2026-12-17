---
title: 'Shipping Sievra v1.0: A Windows Sync Manager Built on .NET 10, rclone Sidecar, and .gitignore Filters'
---

Shipped **Sievra** as an open-source (GPL-3.0) Windows desktop app at [github.com/kevinap29/sievra](https://github.com/kevinap29/sievra). It pairs a **.NET 10 MAUI Blazor Hybrid** interface with an isolated `rclone rcd` sidecar so local dev folders can sync to Google Drive, SMB NAS, and USB drives while translating root and nested `.gitignore` rules automatically.

The first four days after `v1.0.0` were busier than expected. Pointing it at real multi-repo workloads surfaced sharp bugs that took five patch releases (`v1.0.1` through `v1.0.5`) to settle:

- Running two `bisync` jobs at once crashed `rclone rcd`. Moving `bisync` behind `_bisyncExecutionLock` and upgrading bundled `rclone` to `v1.71.0` stabilized two-way runs while keeping one-way and mixed syncs parallel (`MaxConcurrentJobs = 2`).
- Mid-sync crashes left `*.lck` files in `bisync-workdir` that locked runs out for 15 minutes (`prior lock file found`). The daemon now waits for process exit and removes stale lock files before watchdog restarts, skipping symlinks and leaving `.lst` baselines intact.
- Path validation now blocks traversal (`..`), rooted drive paths, UNC paths (`\\server\share`), and overlapping local pairs, backed by a `--dry-run` preview modal and a `/conflicts` view for resolving `.conflict1`/`.conflict2` files.

On the daily-driver side, the release includes System Tray controls, Windows autostart, Sleep/Resume watchdog grace, DPAPI-encrypted `rclone.conf`, and Velopack installers with in-app delta updates.
