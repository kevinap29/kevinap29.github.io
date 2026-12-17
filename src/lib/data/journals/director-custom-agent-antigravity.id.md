---
title: 'Merakit Pipeline Multi-Agent Video 3D dengan Svelte 5, Threlte v8, Whisper, dan FFmpeg'
---

Setelah membangun `antigravity-custom-agents` untuk alur kerja SDLC, saya membuat paket terpisah bernama **director-custom-agent-antigravity** khusus untuk memproduksi video storytelling 3D vertikal (`9:16`). Paket ini dirancang aditif supaya bisa dipasang di `~/.gemini` berdampingan dengan agent SDLC tanpa menimpa satu file pun.

Pekerjaannya dibagi ke satu orkestrator (`video-director`) dan empat subagent (`audio-timing`, `scene-svelte-three`, `video-qa-render`, serta `asset-3d-blender` yang opsional). Seluruh pipeline berjalan **audio-first dan deterministik** agar timing antar frame selalu konsisten saat dirender ulang.

Alurnya dimulai dari audio sebelum satu frame 3D pun diambil. Narasi dibuat lewat Edge-TTS (dengan fallback offline Piper atau OS TTS), lalu `faster-whisper` memecah timestamp per kata untuk membentuk kurva lip-sync VRM gabungan G2P dan spektral. Setelah durasi terkunci, starter kit **Svelte 5 + Threlte v8** (`renderMode="manual"`) menggerakkan animasi GSAP per frame dengan framing kamera `9:16` berbasis `Box3` dan normalisasi pose VRM 0.x/1.0. Frame ditangkap lewat Playwright Chromium WebGL (memakai GPU bila tersedia, atau multi-worker CPU SwiftShader secara sharded), lalu dirangkai dengan FFmpeg NVENC beserta auto-ducking audio.

Saat `library/catalog.json` masih kosong, auto-fetcher langsung jalan tanpa wajib API key dengan menarik HDRI dan model 3D dari Poly Haven, avatar VRM 1.0 berlisensi MIT, serta membuat SFX dan BGM prosedural 48 kHz. API key tambahan untuk Poly Pizza, Sketchfab, atau Freesound tetap opsional dan disimpan terpisah di `~/.gemini/.director-keys.env`.

Di praktiknya, waktu debugging paling banyak habis di lapisan Python dan Windows CI:

- Prefetch model Whisper memakai `curl --http1.1` yang bisa dilanjutkan ulang dengan verifikasi SHA-256.
- Mengunci `av==18.1.1` (`<19`) ditambah bypass NumPy 16 kHz agar decoding audio tidak patah saat versi pustaka naik.
- Fallback otomatis ke CPU begitu `cublas64_12.dll` tidak ditemukan di mesin host.
- Proteksi konflik 3 arah pada perintah `upgrade-project` supaya folder `workspace/` dan `library/` milik pengguna tidak pernah tertimpa.

Repositori ini masih bersifat privat selagi starter kit dan pipeline render E2E-nya terus dirapikan.
