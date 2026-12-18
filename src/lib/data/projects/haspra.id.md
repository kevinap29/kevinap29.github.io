# Masalah yang Ingin Diselesaikan

Menghubungkan model AI cloud seperti **Gemini Web** ke repositori kode di mesin lokal biasanya memaksa developer memilih antara dua hal yang sama-sama tidak nyaman: terus-menerus menyalin file secara manual ke jendela chat, atau membuka akses shell lokal yang terlalu longgar ke internet. Di sisi lain, CLI dan IDE lokal tetap butuh akses cepat ke workspace tanpa harus melewati alur browser yang berbelit.

Saya membangun **Haspra** sebagai daemon MCP lokal lintas OS (Windows, Linux, macOS) berbasis **.NET 10** yang gratis dan open-source (Apache License 2.0). Tujuannya satu: menjembatani klien AI cloud lewat Remote MCP dan OAuth 2.1 sekaligus CLI atau IDE lokal lewat Static Bearer PAT ke repositori yang masuk daftar izin, tanpa pernah membuka shell bebas atau mengekspos panel kontrol lokal ke jaringan publik.

# Arsitektur dan Tradeoff Keamanan

Inti isolasi Haspra ada pada Kestrel yang memisahkan lalu lintas ke dua port berbeda. Hanya port `:5100` yang boleh ditaruh di belakang Cloudflare Tunnel, Caddy, atau Nginx. Daftar rutenya dikunci ketat pada `/mcp`, `/healthz`, `/.well-known/oauth-*`, dan `/oauth/*`, lengkap dengan pembatasan percobaan autentikasi gagal per IP. Sementara itu, port `:5101` hanya mengikat ke loopback untuk menjalankan Embedded Admin UI dan Approval Queue, tanpa CORS, memakai nonce CSRF per-boot, CSP ketat, nol URL HTTP eksternal, serta notifikasi desktop bawaan.

Setiap panggilan alat yang masuk harus melewati lima gerbang keamanan yang bersifat fail-closed sebelum menyentuh file:

- Autentikasi ganda berbasis `FixedTimeEquals` yang bisa langsung dibekukan kapan saja lewat tombol global `Pause All Calls`.
- Validasi batas path kanonik untuk memblokir symlink, Windows ADS dan nama 8.3, folder `.git/**`, serta denylist file rahasia, lalu disambungkan ke jembatan tri-layout `sdlc-guardrails.mjs`.
- Loop Breaker yang langsung memutus eksekusi apabila terjadi lebih dari 10 mutasi dalam 60 detik atau 3 kegagalan beruntun.
- Approval Queue lokal dengan preview unified diff, batas waktu 75 detik, heartbeat MCP tiap 10 detik agar sesi klien tidak putus, serta Safe Mode untuk melindungi file build dan manifest penting.
- Penulisan file secara atomik dengan pengecekan anti-TOCTOU yang seluruh jejak auditnya dicatat ke SQLite WAL.

# Pelajaran Hardening Menuju v1.0

Membuat protokolnya berjalan hanya bagian awal. Pengujian harian di Windows, Linux, dan macOS memunculkan beberapa masalah teknis yang cukup tajam sampai akhirnya siap dirilis sebagai `v1.0.0`:

- Di `v0.4.9`, distribusi Windows dipindah dari binary single-file yang mengekstrak diri ke `%TEMP%` di balik `conhost.exe` tersembunyi menjadi bundle multi-file tanpa ekstraksi. Pola lama itu sering memicu heuristik antivirus Windows dan menyisakan proses yatim. Sekarang CLI (`haspra.exe`) dipisah dari host background native WinExe (`haspraw.exe`) tanpa jendela konsol, dengan sinyal shutdown bersih lewat `EventWaitHandle`.
- Otomatisasi service lintas OS ternyata sensitif terhadap encoding file konfigurasi. Task Scheduler di Windows mewajibkan XML berformat UTF-16LE agar impor tugas tidak gagal diam-diam, sedangkan LaunchAgent di macOS menuntut file `.plist` dalam UTF-8 bersih.
- Fitur `haspra update` dirancang memverifikasi checksum SHA-256 secara ketat, disertai validasi redirect manual dan penghapusan header sensitif setiap kali mengikuti redirect antar-host saat mengunduh rilis.

# Rilis Open-Source v1.0.0 dan Ekosistem DX

Versi `v1.0.0` resmi dibuka ke publik di bawah lisensi Apache 2.0 agar developer lain bisa memasang dan mengaudit setiap gerbang keamanannya sendiri. Proses pemasangan diperingkas lewat skrip 1-liner (`install.ps1` untuk Windows dan `install.sh` untuk Linux/macOS), dilanjutkan wizard interaktif `haspra setup` dan manajemen daemon `haspra service`.

Untuk memudahkan eksplorasi sebelum memasang daemon lokal, saya juga menyusun dokumentasi bilingual berbasis SvelteKit 2 lengkap dengan sandbox demo interaktif di [kevinap29.github.io/haspra](https://kevinap29.github.io/haspra/). Kode sumber, arsitektur keamanan, dan binari rilis lintas OS tersedia di [github.com/kevinap29/haspra](https://github.com/kevinap29/haspra).
