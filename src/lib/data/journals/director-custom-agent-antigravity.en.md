---
title: 'Wiring a Multi-Agent 3D Video Pipeline with Svelte 5, Threlte v8, Whisper, and FFmpeg'
---

After building `antigravity-custom-agents` for software engineering workflows, I put together a separate add-on kit called **director-custom-agent-antigravity** for producing vertical (`9:16`) 3D storytelling videos. It installs additively into `~/.gemini` right next to the SDLC agents with zero file collisions.

Work splits across one orchestrator (`video-director`) and four subagents (`audio-timing`, `scene-svelte-three`, `video-qa-render`, plus an opt-in `asset-3d-blender`). The pipeline is **audio-first and deterministic** so every re-render lands on the exact same frame timing.

Audio comes first before any 3D frame is captured. Narration runs through Edge-TTS (with offline Piper or OS TTS fallback), `faster-whisper` extracts word-level timestamps, and a hybrid G2P and spectral pass builds the VRM lip-sync curves. Once timing is locked, the **Svelte 5 + Threlte v8** starter kit (`renderMode="manual"`) seeks GSAP animations frame by frame using `Box3`-based `9:16` shot presets and normalized VRM 0.x/1.0 poses. Playwright Chromium WebGL captures the frames (auto-selecting GPU, or falling back to sharded multi-worker CPU SwiftShader) before FFmpeg NVENC masters the final cut with audio auto-ducking.

When `library/catalog.json` is empty, a built-in fetcher works without mandatory API keys by pulling Poly Haven HDRIs and 3D models, grabbing a curated MIT-licensed VRM 1.0 host, and synthesizing 48 kHz procedural SFX and BGM. Extra keys for Poly Pizza, Sketchfab, or Freesound stay optional and masked in `~/.gemini/.director-keys.env`.

Most real debugging happened in the Python and Windows CI glue:

- Resumable `curl --http1.1` Whisper model prefetching backed by SHA-256 verification.
- Pinning `av==18.1.1` (`<19`) with a 16 kHz NumPy bypass to keep audio decoding intact across dependency shifts.
- Automatic CPU fallback whenever `cublas64_12.dll` is missing on the host machine.
- A 3-way conflict guard on `upgrade-project` so user files under `workspace/` and `library/` never get overwritten.

The repository stays private for now while I keep tightening the starter kit and end-to-end render pipeline.
