# Masalah yang Ingin Diselesaikan

Menjaga beberapa folder kerja di Windows supaya tetap sinkron ke Google Drive, NAS SMB di jaringan lokal, dan drive USB itu cepat sekali jadi berantakan. Dua hal yang paling sering bikin repot: folder `node_modules/`, `bin/`, atau `obj/` ikut terunggah karena lupa bikin aturan pengecualian manual, sementara aplikasi sync bawaan biasanya terlalu berat atau memaksa lewat akun cloud pihak ketiga.

Saya membangun **Sievra** sebagai aplikasi desktop Windows yang gratis, open-source (GPL-3.0), dan jalan sepenuhnya di lokal tanpa telemetri. Tujuannya cukup jelas: satu aplikasi yang bersih untuk menjelajah folder lokal sekaligus mengatur sinkronisasi satu arah (`copy` atau `mirror`) dan dua arah (`bisync`) ke beberapa tujuan.

# Pilihan Arsitektur

Sievra memakai **.NET 10 MAUI Blazor Hybrid (Unpackaged)** dengan Tailwind CSS yang dikompilasi offline. Daripada menulis mesin transfer file dari nol lalu menghabiskan waktu mengejar edge case jaringan dan file system, saya membungkus `rclone rcd` sebagai sidecar lokal yang terisolasi.

Setiap sesi Sievra menjalankan `rclone.exe` bawaan yang sudah diverifikasi SHA-256 pada port localhost dinamis, lengkap dengan Basic Auth acak per sesi (`RCLONE_RC_USER` dan `RCLONE_RC_PASS`). Proses sidecar diikat ke Windows Job Object supaya otomatis mati saat aplikasi ditutup dan tidak meninggalkan proses yatim. Untuk keamanan kredensial remote, file `rclone.conf` dienkripsi memakai Windows DPAPI.

Di sisi filter, Sievra memindai file ignore dari root sampai sub-folder (`.gitignore`, `.dockerignore`, `.eslintignore`, `.prettierignore`, `.npmignore`, `.gdignore`), lalu menggabungkannya dengan preset dev dan aturan kustom ke format filter `rclone`. Pengguna bisa menguji path secara langsung lewat path tester di UI. Ada juga pengecekan hash SHA-256 pada filter supaya perubahan aturan tidak diam-diam merusak baseline `--resync`.

Sebelum file benar-benar disentuh oleh `mirror` atau `--resync`, pengguna bisa membuka modal Dry-Run Preview (`--dry-run`) untuk melihat daftar pasti file yang akan disalin, diperbarui, atau dihapus. Jika sinkronisasi dua arah menemukan bentrokan, halaman `/conflicts` menampilkan pasangan `.conflict1` dan `.conflict2` agar bisa dipilih secara sadar.

# Masalah Nyata yang Dibenahi sampai v1.0.5

Merilis `v1.0.0` baru setengah jalan. Celah yang lebih tajam justru muncul begitu aplikasi dipakai untuk beberapa repo harian dari `v1.0.1` sampai `v1.0.5`:

- Menjalankan dua job `bisync` secara bersamaan sempat membuat daemon `rclone rcd` crash. Di `v1.0.5`, eksekusi `bisync` dipisahkan lewat antrean khusus (`_bisyncExecutionLock`), sedangkan job satu arah dan campuran tetap berjalan paralel (`MaxConcurrentJobs = 2`). Versi `rclone` bawaan juga diperbarui ke `v1.71.0` di mana `bisync` sudah keluar dari status beta.
- Ketika sidecar mati di tengah proses, sisa file `*.lck` di `bisync-workdir` tadinya bikin job berikutnya ditolak selama 15 menit dengan error `prior lock file found`. Sekarang `RcloneDaemonService` menunggu proses lama benar-benar keluar lalu menghapus `*.lck` yatim secara aman (melewati symlink dan menjaga file baseline `.lst`) sebelum watchdog menyalakan ulang sidecar.
- Validasi path saat konfigurasi pasangan folder dan penjelajahan remote diperketat agar menolak path traversal (`..`), path absolut dengan huruf drive, UNC path (`\\server\share`), serta dua pasangan folder lokal yang saling tumpang tindih.

# Pemakaian Harian dan Distribusi

Agar nyaman dibiarkan aktif sepanjang hari di Windows, Sievra mendukung single-instance, minimize ke System Tray (dengan menu `Open`, `Pause All`, `Preferences`, `Quit` plus notifikasi jika ada konflik atau error), opsi `--autostart`, masa tenggang watchdog saat Windows masuk mode Sleep/Resume, dan pembersihan kredensial di rolling log.

Rilisnya dibangun otomatis lewat GitHub Actions memakai Velopack, menghasilkan installer (`Sievra-win-Setup.exe`), arsip portabel (`.zip`), serta delta auto-update dari dalam aplikasi yang menghentikan sidecar dengan bersih sebelum restart. Kode sumber dan rilis resminya ada di [github.com/kevinap29/sievra](https://github.com/kevinap29/sievra).
