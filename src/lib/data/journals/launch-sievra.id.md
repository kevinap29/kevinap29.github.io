---
title: 'Merilis Sievra v1.0: Sync Manager Windows dengan .NET 10, rclone Sidecar, dan Filter .gitignore'
---

Merilis **Sievra** secara open-source (GPL-3.0) di [github.com/kevinap29/sievra](https://github.com/kevinap29/sievra), aplikasi desktop Windows berbasis **.NET 10 MAUI Blazor Hybrid** untuk menjelajah folder lokal dan menyinkronkan file ke Google Drive, NAS SMB, serta drive USB lewat sidecar `rclone rcd` yang membaca `.gitignore` secara otomatis.

Empat hari pertama setelah `v1.0.0` ternyata jauh lebih padat dari dugaan. Begitu dipakai langsung untuk beberapa repo harian, beberapa bug muncul dan dibereskan bertahap sampai `v1.0.5`:

- Menjalankan dua job `bisync` bersamaan sempat bikin `rclone rcd` crash. Eksekusi `bisync` sekarang antre lewat `_bisyncExecutionLock` sambil menaikkan `rclone` bawaan ke `v1.71.0`, sementara sync satu arah dan campuran tetap berjalan paralel (`MaxConcurrentJobs = 2`).
- Sisa file `*.lck` di `bisync-workdir` setelah crash tadinya memicu lockout 15 menit (`prior lock file found`). Daemon sekarang menunggu proses lama keluar lalu membersihkan lock yatim otomatis sebelum watchdog restart, tanpa menyentuh symlink atau file baseline `.lst`.
- Validasi path diperketat untuk menolak traversal (`..`), drive letter absolut, UNC path (`\\server\share`), dan pasangan folder lokal yang tumpang tindih, ditambah modal `--dry-run` preview dan halaman `/conflicts` untuk menangani file `.conflict1`/`.conflict2`.

Di luar perbaikan mesin sync, rilis ini juga sudah membawa System Tray, autostart Windows, toleransi watchdog saat Sleep/Resume, enkripsi `rclone.conf` dengan Windows DPAPI, dan packaging installer plus delta auto-update lewat Velopack.
