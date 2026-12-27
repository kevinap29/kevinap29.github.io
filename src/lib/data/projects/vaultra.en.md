# Why I Built It

Working across multiple AI coding clients like Gemini Web, local IDEs, and terminal agents quickly exposes a practical problem: architectural decisions, bug postmortems, and repository conventions disappear the moment a chat session ends. Hosted memory SaaS platforms lock those notes behind third-party servers, while ad-hoc scripts tied to a single vector database break the moment a setup moves from a laptop to a small Linux VPS.

I built **Vaultra MCP** as a free, open-source (Apache License 2.0) local-first AI agent memory vault written in **.NET 10**. It ships as a single self-contained runtime with zero external database dependencies by default, exposes 9 strictly typed MCP tools over both local `--stdio` and Remote Streamable HTTP (`/mcp`) with OAuth 2.1, and lets developers swap storage backends or embedding providers without rewriting their agent workflow.

# Pluggable Architecture and Security Guardrails

Vaultra keeps its core contracts zero-dependency inside `VaultraMcp.Abstractions` (`IMemoryStore`, `IMemoryMirror`, and `IEmbeddingProvider`), backed by Vertical Slice Architecture, custom `IMediator`, FluentValidation, and strict DB-First SQLite schema scripts. Out of the box, storage and embeddings can be mixed to match the host machine:

- Default `sqlite` store combining SQLite WAL, FTS5 BM25 lexical search, float32 BLOB cosine vectors, and Reciprocal Rank Fusion (RRF) with zero external services.
- `qdrant` provider supporting both standard collections and `legacy-qdrant-flat` compatibility with deterministic RFC 4122 UUIDv5 deduplication and read-only `browse_only` namespaces.
- `obsidian` support working either as a primary Markdown vault with an incremental SHA-256 SQLite sidecar index (Mode A) or as a one-way managed projection mirror (Mode B) that never touches human-written notes.
- Five embedding options covering `none` (instant FTS5), local INT8 ONNX (`BAAI/bge-small-en-v1.5`), Ollama, OpenAI-compatible endpoints, and Gemini.

All 9 MCP tools (`memory_search`, `memory_store`, `memory_list`, `memory_get`, `memory_forget`, `memory_forget_batch`, `memory_namespaces`, `memory_namespace_create`, `memory_status`) advertise formal JSON Schema 2020-12 input constraints, MCP tool annotations, and typed `outputSchema` with dual `StructuredContent` and text JSON responses. Before anything touches storage or embeddings, a 15-rule `SecretGuard` scans all text, tags, links, and metadata fields to block accidental credential leaks. Remote access uses OAuth 2.1 with PKCE `S256` or Static Bearer PATs, while the embedded Svelte 5 Operator Dashboard manages namespaces, audit trails, and real-time SSE events.

# Real-World Hardening Through v1.0.3

Running Vaultra continuously on a 2 GB Linux VPS alongside Qdrant and connecting it from Chromium-based cloud clients surfaced concrete runtime bugs that shaped `v1.0.1` through `v1.0.3`:

- Long ~512-token ONNX inferences initially caused glibc heap retention and cgroup v2 silent-freeze throttling without crashing the process. Disabling `EnableCpuMemArena` and `EnableMemoryPattern`, serializing inference with `SemaphoreSlim(1, 1)`, invoking Linux `libc!malloc_trim(0)` post-dispose, and pinning glibc mmap thresholds kept steady VPS memory safely under 448 MB.
- In `v1.0.2`, `.tar.gz` bundles containing a leading `.` root entry tripped the installer path guard on Linux and macOS. Both `install.sh` and `vaultra update` now skip benign directory root entries while continuing to block `..` traversal, symlinks, and reserved filenames.
- Real browser testing on Chromium revealed that `form-action 'self'` blocked cross-origin `302 Found` redirects on `POST /oauth/authorize`. Version `v1.0.3` scopes CSP `form-action` strictly to `'self'` plus the single allowlist-validated `redirect_uri` origin while keeping `vlt_oauth_poll` cookies `HttpOnly` and `SameSite=Strict`.
- Standard `.NET ConfigurationBinder` appended custom array settings onto built-in default lists instead of replacing them. `VaultraOptionsBinder` now walks `IConfigurationRoot.Providers` with strict replace semantics and fail-closed `[]` support, bringing automated test coverage to 86/86 passing Release tests.

# Open-Source Ecosystem, Registry, and Live Demo

Vaultra MCP `v1.0.3` is published under the Apache License 2.0 on [GitHub](https://github.com/kevinap29/vaultra), indexed in the Official MCP Registry as `io.github.kevinap29/vaultra` with signed GHCR OCI images, and verified on [Glama.ai](https://glama.ai/mcp/servers/kevinap29/vaultra). Installation takes one command via SHA-256 verified `install.ps1` or `install.sh`, with atomic full-bundle upgrades via `vaultra update`.

You can explore the bilingual SvelteKit 3 documentation at [kevinap29.github.io/vaultra](https://kevinap29.github.io/vaultra/), inspect the [interactive changelog](https://kevinap29.github.io/vaultra/changelog/), or try the Operator Dashboard in the [browser live demo](https://kevinap29.github.io/vaultra/demo/).
