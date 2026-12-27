---
title: 'Merilis Vaultra MCP v1.0.3: Brankas Memori Agen AI Pluggable untuk SQLite, Qdrant, dan Obsidian'
---

Merilis **Vaultra MCP** (`v1.0.0` hingga `v1.0.3`) sebagai proyek open-source Apache License 2.0 di [github.com/kevinap29/vaultra](https://github.com/kevinap29/vaultra), menggantikan layanan lama `central-memory-mcp` dengan brankas memori **.NET 10** yang lokal-pertama, pluggable, dan siap dipakai dari CLI lokal, IDE, maupun klien AI cloud.

Perubahan arsitektur utamanya ada pada pemisahan kontrak penyimpanan, mirror, dan embedding bebas dependensi (`IMemoryStore`, `IMemoryMirror`, `IEmbeddingProvider`). Instalasi baru langsung berjalan offline memakai SQLite WAL dengan gabungan FTS5 BM25 + vektor kosinus float32 Reciprocal Rank Fusion (RRF) tanpa layanan eksternal, sementara deployment VPS eksisting bisa langsung menyambung ke Qdrant (kompatibel `legacy-qdrant-flat` dengan deduplikasi RFC 4122 UUIDv5) atau vault Markdown Obsidian baik sebagai penyimpanan utama (Mode A) maupun mirror satu arah terkelola (Mode B) yang menjaga catatan manual pengguna tetap aman.

Pada `v1.0.1` sampai `v1.0.2`, antarmuka MCP diperluas dari 4 menjadi 9 tool bertipe ketat (`memory_search`, `memory_store`, `memory_list`, `memory_get`, `memory_forget`, `memory_forget_batch`, `memory_namespaces`, `memory_namespace_create`, `memory_status`). Setiap tool memublikasikan anotasi MCP, batasan input formal JSON Schema 2020-12 lewat `VaultraMcpSchemaOptions`, serta `outputSchema` dengan payload ganda `StructuredContent` dan teks JSON di transport `--stdio` maupun OAuth 2.1 Streamable HTTP `/mcp`, dengan penyaringan 15 aturan `SecretGuard` sebelum data disimpan.

Penggunaan nyata di VPS Linux 2 GB RAM dan pengujian browser Chromium memunculkan perbaikan teknis paling krusial menuju `v1.0.3`:

- Penyetelan ONNX INT8 lokal (`BAAI/bge-small-en-v1.5`) dengan menonaktifkan `EnableCpuMemArena` dan `EnableMemoryPattern`, menyerialisasi inferensi lewat `SemaphoreSlim`, memanggil `libc!malloc_trim(0)` di Linux setelah dispose, serta mengunci ambang mmap glibc agar terbebas dari silent-freeze cgroup v2 di bawah batas 448 MB.
- Mengganti perilaku array-append bawaan `.NET ConfigurationBinder` dengan `VaultraOptionsBinder` agar override array di `vaultra.json` atau `.env` memakai semantik replace penuh dan mendukung `[]` fail-closed.
- Membatasi CSP `form-action` pada `GET /oauth/authorize` secara ketat ke `'self'` ditambah satu origin `redirect_uri` yang tervalidasi allowlist agar Chromium tidak memblokir redirect `302 Found` lintas-origin pasca-consent tanpa melemahkan cookie `vlt_oauth_poll` (`HttpOnly; SameSite=Strict`).
- Memperbaiki validasi entri root `.` pada arsip `.tar.gz` di `install.sh` dan `vaultra update`, sekaligus memigrasikan dialog website dokumentasi ke Svelte 5 `{@attach}` agar unmount bersih (`86/86` tes Release lulus).

Vaultra `v1.0.3` kini berjalan penuh di VPS produksi, terpublikasi di Official MCP Registry (`io.github.kevinap29/vaultra`) lengkap dengan image OCI GHCR berlabel kepemilikan, serta terverifikasi di [Glama.ai](https://glama.ai/mcp/servers/kevinap29/vaultra). Dokumentasi bilingual SvelteKit 3, changelog interaktif, dan sandbox demo Operator Dashboard dapat dicoba di [kevinap29.github.io/vaultra](https://kevinap29.github.io/vaultra/).
