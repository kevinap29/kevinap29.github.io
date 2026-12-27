# Masalah yang Ingin Diselesaikan

Bekerja lintas klien AI seperti Gemini Web, IDE lokal, dan agen terminal cepat memunculkan masalah yang sama: keputusan arsitektur, catatan perbaikan bug, dan konvensi repositori hilang begitu sesi chat ditutup. Layanan memori cloud pihak ketiga mengunci catatan teknis di server luar, sementara skrip kustom yang terikat pada satu vector database langsung rapuh ketika setup berpindah dari laptop ke VPS Linux berkapasitas kecil.

Saya membangun **Vaultra MCP** sebagai brankas memori agen AI yang gratis, open-source (Apache License 2.0), dan lokal-pertama berbasis **.NET 10**. Aplikasinya berjalan dalam satu runtime self-contained tanpa dependensi database eksternal secara default, menyediakan 9 MCP tools bertipe ketat lewat transport lokal `--stdio` maupun Remote Streamable HTTP (`/mcp`) dengan OAuth 2.1, dan memungkinkan pergantian backend penyimpanan atau embedding tanpa mengubah alur kerja agen.

# Arsitektur Pluggable dan Guardrail Keamanan

Vaultra menjaga kontrak intinya bebas dependensi di `VaultraMcp.Abstractions` (`IMemoryStore`, `IMemoryMirror`, dan `IEmbeddingProvider`), ditopang Vertical Slice Architecture, `IMediator` kustom, FluentValidation, serta skrip skema SQLite DB-First. Backend penyimpanan dan embedding dapat dipadukan sesuai kapasitas mesin:

- Penyimpanan bawaan `sqlite` yang menggabungkan SQLite WAL, pencarian leksikal FTS5 BM25, vektor kosinus float32 BLOB, dan Reciprocal Rank Fusion (RRF) tanpa layanan eksternal.
- Provider `qdrant` untuk koleksi standar maupun mode kompatibilitas `legacy-qdrant-flat` dengan deduplikasi deterministik RFC 4122 UUIDv5 dan namespace `browse_only` baca-saja.
- Dukungan `obsidian` baik sebagai penyimpanan utama file Markdown dengan indeks sidecar SQLite SHA-256 inkremental (Mode A) maupun proyeksi mirror satu arah (Mode B) yang tidak pernah menyentuh catatan milik pengguna.
- Lima opsi embedding mencakup `none` (FTS5 instan), ONNX INT8 lokal (`BAAI/bge-small-en-v1.5`), Ollama, endpoint kompatibel OpenAI, dan Gemini.

Seluruh 9 MCP tools (`memory_search`, `memory_store`, `memory_list`, `memory_get`, `memory_forget`, `memory_forget_batch`, `memory_namespaces`, `memory_namespace_create`, `memory_status`) memublikasikan batasan input formal JSON Schema 2020-12, anotasi tool MCP, serta `outputSchema` bertipe ketat dengan respons ganda `StructuredContent` dan teks JSON. Sebelum data masuk ke embedding atau penyimpanan, 15 aturan `SecretGuard` memindai teks, tag, link, dan metadata agar kredensial tidak pernah tersimpan tidak sengaja. Akses jarak jauh dilindungi OAuth 2.1 + PKCE `S256` atau Static Bearer PAT, sedangkan Operator Dashboard Svelte 5 tertanam menangani manajemen namespace, log audit, dan event SSE secara langsung.

# Pelajaran Hardening Nyata Hingga v1.0.3

Menjalankan Vaultra setiap hari di VPS Linux 2 GB RAM berdampingan dengan Qdrant serta menghubungkannya dari klien cloud berbasis Chromium mengungkap beberapa edge case penting sejak `v1.0.0` menuju `v1.0.3`:

- Inferensi ONNX dengan teks panjang (~512 token) awalnya memicu retensi heap glibc dan throttling senyap cgroup v2 tanpa memicu crash. Menonaktifkan `EnableCpuMemArena` dan `EnableMemoryPattern`, menyerialisasi inferensi lewat `SemaphoreSlim(1, 1)`, memanggil `libc!malloc_trim(0)` khusus Linux setelah dispose, dan mengunci ambang mmap glibc menjaga konsumsi RAM VPS tetap aman di bawah 448 MB.
- Pada `v1.0.2`, arsip `.tar.gz` yang memiliki entri direktori root `.` sempat ditolak oleh penjaga path installer di Linux dan macOS. Kini `install.sh` maupun `vaultra update` melewati entri direktori root `.` secara aman sembari tetap memblokir traversal `..`, symlink, dan nama file terlarang.
- Pengujian browser nyata di Chromium menemukan bahwa direktif CSP `form-action 'self'` ikut memblokir redirect `302 Found` lintas-origin setelah `POST /oauth/authorize`. Di `v1.0.3`, `form-action` dibatasi ketat hanya ke `'self'` ditambah satu origin `redirect_uri` yang sudah lolos allowlist, sambil mempertahankan cookie `vlt_oauth_poll` sebagai `HttpOnly` dan `SameSite=Strict`.
- Perilaku bawaan `.NET ConfigurationBinder` menggabungkan array konfigurasi pengguna ke daftar default alih-alih menggantinya. `VaultraOptionsBinder` kini menelusuri `IConfigurationRoot.Providers` dengan semantik replace ketat dan dukungan array kosong fail-closed `[]`, memperluas cakupan tes otomatis menjadi 86/86 tes Release lolos.

# Ekosistem Open-Source, Registry, dan Demo Langsung

Vaultra MCP `v1.0.3` tersedia publik di bawah lisensi Apache 2.0 di [GitHub](https://github.com/kevinap29/vaultra), terdaftar di Official MCP Registry sebagai `io.github.kevinap29/vaultra` dengan image OCI GHCR berlabel kepemilikan, serta berstatus Verified Owner di [Glama.ai](https://glama.ai/mcp/servers/kevinap29/vaultra). Instalasi cukup satu perintah lewat `install.ps1` atau `install.sh` terverifikasi SHA-256, dilengkapi pembaruan atomik lewat `vaultra update`.

Dokumentasi bilingual berbasis SvelteKit 3 dapat dijelajahi di [kevinap29.github.io/vaultra](https://kevinap29.github.io/vaultra/), lengkap dengan [changelog interaktif](https://kevinap29.github.io/vaultra/changelog/) dan [demo Operator Dashboard di browser](https://kevinap29.github.io/vaultra/demo/).
