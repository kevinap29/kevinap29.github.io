---
title: 'Shipping Vaultra MCP v1.0.3: A Pluggable Local-First AI Agent Memory Vault for SQLite, Qdrant, and Obsidian'
---

Shipped **Vaultra MCP** (`v1.0.0` through `v1.0.3`) as a public Apache License 2.0 project at [github.com/kevinap29/vaultra](https://github.com/kevinap29/vaultra), retiring my earlier single-purpose `central-memory-mcp` service in favor of a pluggable, local-first **.NET 10** memory vault that works across local CLIs, IDEs, and remote cloud AI clients.

The core shift was decoupling storage, mirroring, and embeddings behind zero-dependency abstractions (`IMemoryStore`, `IMemoryMirror`, `IEmbeddingProvider`). A fresh install now runs completely offline on SQLite WAL with FTS5 BM25 + float32 cosine vector Reciprocal Rank Fusion (RRF) and zero external services, while existing VPS setups can point straight at Qdrant (`legacy-qdrant-flat` compatibility with RFC 4122 UUIDv5 deduplication) or mount an Obsidian Markdown vault as either a primary store (Mode A) or a managed one-way mirror (Mode B) that preserves human notes.

Between `v1.0.1` and `v1.0.2`, the MCP surface expanded from 4 tools to 9 strictly typed tools (`memory_search`, `memory_store`, `memory_list`, `memory_get`, `memory_forget`, `memory_forget_batch`, `memory_namespaces`, `memory_namespace_create`, `memory_status`). Every tool exposes MCP annotations, formal JSON Schema 2020-12 input constraints via `VaultraMcpSchemaOptions`, and typed `outputSchema` with dual `StructuredContent` and text JSON payloads across both `--stdio` and OAuth 2.1 Streamable HTTP `/mcp`. All inputs pass a 15-rule `SecretGuard` before touching disk or embeddings.

Production mileage on a 2 GB Linux VPS and real Chromium browser tests uncovered the sharpest engineering fixes for `v1.0.3`:

- Tuning local INT8 ONNX (`BAAI/bge-small-en-v1.5`) by disabling `EnableCpuMemArena` and `EnableMemoryPattern`, serializing runs under `SemaphoreSlim`, calling Linux `libc!malloc_trim(0)` after dispose, and tightening glibc mmap thresholds to eliminate cgroup v2 silent-freeze throttling under a 448 MB cap.
- Replacing default `.NET ConfigurationBinder` array-append behavior with `VaultraOptionsBinder` so overrides in `vaultra.json` or `.env` cleanly replace allowlists and support fail-closed `[]`.
- Scoping `GET /oauth/authorize` CSP `form-action` strictly to `'self'` plus the allowlist-validated `redirect_uri` origin so Chromium does not block cross-origin `302 Found` redirects after consent while keeping `vlt_oauth_poll` cookies `HttpOnly; SameSite=Strict`.
- Fixing `.tar.gz` leading `.` root entry validation in `install.sh` and `vaultra update`, plus migrating docs website dialogs to Svelte 5 `{@attach}` unmount cleanup (`86/86` automated Release tests passing).

Vaultra `v1.0.3` is now live on my production VPS, published to the Official MCP Registry (`io.github.kevinap29/vaultra`) with labeled GHCR OCI images, and verified on [Glama.ai](https://glama.ai/mcp/servers/kevinap29/vaultra). Bilingual SvelteKit 3 docs, an interactive changelog, and a browser sandbox of the Operator Dashboard are live at [kevinap29.github.io/vaultra](https://kevinap29.github.io/vaultra/).
