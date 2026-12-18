---
title: 'Merilis Haspra v1.0: Daemon MCP Lintas OS Open-Source dengan Isolasi Dual-Port dan 5 Gerbang Keamanan'
---

Merilis **Haspra v1.0.0** secara open-source (Apache License 2.0) di [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra), daemon MCP lokal lintas OS (Windows, Linux, macOS) berbasis **.NET 10** self-contained yang menghubungkan klien AI cloud seperti **Gemini Web** (lewat Remote MCP dan OAuth 2.1) atau CLI/IDE lokal (lewat Static Bearer PAT) ke repositori lokal yang masuk daftar izin.

Batasan utamanya datang dari soal kepercayaan: saya ingin model cloud bisa membaca kode dan mengusulkan perubahan nyata tanpa harus membuka akses shell bebas atau mengekspos panel kontrol lokal ke internet publik. Dari sana muncul pola isolasi dua port di Kestrel. Port `:5100` adalah satu-satunya yang boleh ditaruh di belakang Cloudflare Tunnel, Caddy, atau Nginx, dengan daftar rute sangat sempit (`/mcp`, `/healthz`, `/.well-known/oauth-*`, `/oauth/*`) plus rate-limit kegagalan auth per IP. Port `:5101` dikunci ketat di localhost untuk Embedded Admin UI dan Approval Queue, tanpa CORS, memakai nonce CSRF per-boot, CSP ketat, nol URL HTTP eksternal, dan notifikasi desktop bawaan.

Di belakangnya, setiap panggilan alat harus lolos lima gerbang keamanan yang bersikap fail-closed:

- Autentikasi ganda dengan perbandingan `FixedTimeEquals` ditambah tombol darurat global `Pause All Calls`.
- Validasi batas path kanonik yang memblokir symlink, Windows ADS/8.3, area `.git/**`, denylist secret, serta terhubung ke jembatan `sdlc-guardrails.mjs`.
- Loop Breaker yang memutus eksekusi jika terjadi lebih dari 10 mutasi dalam 60 detik atau 3 kegagalan beruntun.
- Approval Queue lokal dengan preview unified diff dan batas waktu 75 detik, sambil mengirim heartbeat MCP tiap 10 detik agar koneksi klien tidak putus.
- Penulisan file secara atomik dengan pengecekan anti-TOCTOU yang seluruh jejaknya dicatat ke SQLite WAL.

Pelajaran paling tajam selama pengujian datang dari packaging Windows sejak `v0.4.9`. Rilis awal memakai binary single-file yang mengekstrak diri ke `%TEMP%` di balik proses `conhost.exe` tersembunyi, yang sering memicu heuristik antivirus Windows dan kadang menyisakan proses daemon yatim saat restart. Distribusi Windows kemudian diganti ke bundle multi-file tanpa ekstraksi `%TEMP%`, memisahkan CLI (`haspra.exe`) dari host background native WinExe (`haspraw.exe`) tanpa jendela konsol, dan mengandalkan `EventWaitHandle` untuk shutdown bersih.

Untuk rilis publik `v1.0.0` di bawah Apache License 2.0, pengalaman pemasangan dan operasionalnya dirapikan lewat skrip 1-liner (`install.ps1` dan `install.sh`), wizard `haspra setup`, manajemen background `haspra service`, self-updater `haspra update` berverifikasi SHA-256, serta Embedded Admin UI `:5101` yang lebih matang. Dokumentasi bilingual lengkap dengan demo interaktif di browser bisa dicoba di [kevinap29.github.io/haspra](https://kevinap29.github.io/haspra/), dan kode sumbernya tersedia di [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra).
