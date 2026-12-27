# Changelog

All notable changes to **kevinap29.github.io** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.4.0] - 2026-12-27

### Added

- **Vaultra MCP (`v1.0.3`) Showcase & Bilingual Content:**
  - Added **Vaultra MCP** (`slug: 'vaultra'`, `https://kevinap29.github.io/vaultra/`) to `project-store.svelte.ts` and promoted it into Row 1 of `featuredProjectSlugs` (`['haspra', 'vaultra', 'sveltestart-ai', 'sievra', 'top-hashtags-app', 'web-portofolio']`, moving `mainapidev` to `/project`).
  - Rendered bespoke 16:9 dark cover `static/img/vaultra.png` (`1280x720`, `116.15 KB` PNG) following the Group A visual system with Vaultra's indigo/amber palette and V3 Constellation V mark.
  - Added bilingual EN/ID case studies (`src/lib/data/projects/vaultra.{en,id}.md`, no YAML frontmatter) and launch journals (`src/lib/data/journals/vaultra.{en,id}.md`, synced 1:1 with `messages/{en,id}.json`, expanding timeline entries to 28).
- **Full Technical SEO & GEO Upgrade:**
  - Added centralized SEO & structured data module `src/lib/seo.ts` and upgraded `src/lib/components/SEO.svelte` with trailing-slash canonical URLs, `robots` directives (`index, follow, max-image-preview:large` / `noindex, follow`), `og:site_name`, `og:locale` (`id_ID`/`en_US`), `og:image:alt`, timezone-safe `formatLocalIsoDate`, and XSS-escaped JSON-LD (`ProfilePage`, `Person`, `WebSite`, `CollectionPage`, `ItemList`, `SoftwareSourceCode`/`SoftwareApplication`, `Blog`, `ContactPage`, `BreadcrumbList`).
  - Added `static/llms.txt` (`llmstxt.org` v2.1 format, zero phone PII) tracked via `!static/llms.txt` in `.gitignore`.
  - Declared `https://kevinap29.github.io/vaultra/sitemap.xml` in `static/robots.txt` alongside the main portfolio and Haspra sitemaps (3 active sitemaps).
  - Added 3 unit tests in `src/index.test.ts` covering Vaultra journal frontmatter parity, featured projects, JSON-LD XSS escaping & local date formatting, `robots.txt`, `llms.txt`, and `sitemap.xml` invariants (**7/7** passing).
- **Local Secret-Scan Hygiene & Release Docs:**
  - Added `.gitleaks.toml` extending default rules while excluding gitignored local caches and build outputs (`graphify-out/`, `.svelte-kit/`, `build/`, `.vercel/`).
  - Added `CHANGELOG.md`, synced `README.md` & `AGENTS.md`, and aligned `package.json` / `package-lock.json` version to `2.4.0`.

### Changed

- **Per-Route Meta & Link Hardening:**
  - Fixed `/project/[slug]/+page.svelte` to emit localized project descriptions (`i18n.t(project.descKey)`) instead of the bare project name, added `keywords`, and added `rel="noopener noreferrer"` on the external Live Demo button.
  - Migrated `/contact/` and `/resume/` from raw `<svelte:head>` blocks to `<SEO />`.
- **Sitemap & Resume PDF Decoupling:**
  - Kept `/resume/` as `noindex, follow` to protect contact PII and avoid homepage cannibalization, excluded `/resume/` from `scripts/generate-sitemap.js`, and added per-URL `<lastmod>` timestamps (`23 URLs` including `/project/vaultra/`).
  - Updated `scripts/generate-pdfs-from-sitemap.js` to target `/resume/` directly instead of reading `static/sitemap.xml`.

### Security

- **CI Supply-Chain Hardening & CVE Patching (PR #25):** Enforced top-level `contents: read` permissions, concurrency controls, job timeouts, `npm ci`, and 40-char SHA-pinned GitHub Actions across `.github/workflows/ci.yml` and `deploy.yml`; patched `cross-spawn` (CRITICAL) and `dompurify` (HIGH).

## [2.3.0] - 2026-12-19

### Changed

- **Resume & ATS Print Overhaul (`/resume`):** Added ATS-friendly single-column A4 `@media print` layout, metric-backed EN/ID experience bullets, GPA (`3.67`), GitHub header link, comma-separated print skills, curated public projects, and standardized `MAUI Blazor Hybrid` naming.
- **Archived Diskonin:** Removed the discontinued Diskonin project from active showcase and marked its launch journal entry as archived (`23 URLs` in `static/sitemap.xml`).

## [2.2.0] - 2026-12-18

### Added

- **Haspra `v1.0.0` Public Open-Source Showcase:** Added Haspra project card (`static/img/haspra.png`), bilingual case studies, `Launch` journal entry, and promoted Haspra + Sievra to Row 1 featured projects.
- **Repo Hygiene:** Added `.antigravity-sdlc.json` (`third-party-relaxed` preset).

### Fixed

- **`robots.txt` Deployment Tracking:** Added `!static/robots.txt` beneath `*.txt` in `.gitignore` and declared both portfolio and Haspra sitemaps in `static/robots.txt`.

## [2.1.0] - 2026-12-17

### Added

- Added Antigravity Custom Agents, Sievra, Haspra (Journal), and Director Custom Agent (Journal) entries.
- Unified all project covers onto the 16:9 (`1280x720`) Group A dark cover system, cutting image payload by >75% and replacing old RapidAPI screenshots.

## [2.0.0] - 2026-11-19

### Changed

- Completed P0–P3 website audit fixes and upgraded core toolchain (Vite 8, Vitest 5, ESLint 9, Zod 4).
- Added SveltStart AI and Diskonin project case studies and journal entries.

## [1.2.0] - 2026-04-27

### Added

- Implemented Svelte 5 Runes localization (`Paraglide JS`), modernized Shadcn-Svelte UI, 1-page resume, and fixed GitHub Pages deployment & project sorting.

## [1.1.0] - 2025-07-18

### Changed

- Streamlined build scripts and GitHub Pages deploy workflow with sitemap generation.

## [1.0.0] - 2025-07-18

### Added

- Initial SvelteKit static portfolio release with responsive sidebar, header, drawer navigation, projects, and journal.

[2.4.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v1.2.0...v2.0.0
[1.2.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/kevinap29/kevinap29.github.io/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/kevinap29/kevinap29.github.io/releases/tag/v1.0.0
