# Agent Context & Repository Guide

## Stack Summary

- **Framework:** SvelteKit 2 + Svelte 5 (Runes) + Vite
- **Language & Types:** TypeScript 5, Zod
- **Styling:** Tailwind CSS v4, Bits UI, Lucide Icons
- **i18n:** Paraglide JS (`messages/en.json`, `messages/id.json`)
- **Testing:** Vitest (`npm run test:unit`), Playwright (`npm run test:integration`)
- **Static Export:** `@sveltejs/adapter-static` (`npm run build`)

## Key Commands

- Dev Server: `npm run dev`
- Compile i18n Messages: `npm run paraglide:compile`
- Type & Svelte Check: `npm run check`
- Unit Tests: `npm run test:unit`
- Production Build: `npm run build`
- Sitemap Generator: `npm run generate:sitemap`

## Repository Architecture & Content Rules

- **Projects Store:** `src/lib/data/store/project-store.svelte.ts`
- **Journals Store:** `src/lib/data/store/journal-store.svelte.ts`
- **Projects Markdown:** `src/lib/data/projects/<slug>.<lang>.md` (_Dilarang frontmatter YAML_)
- **Journals Markdown:** `src/lib/data/journals/<slug>.<lang>.md` (_Wajib frontmatter YAML dengan title_)
- **Translation Keys Parity:** Setiap penambahan key di `messages/en.json` wajib ada di `messages/id.json` agar `npm run test:unit` lolos.
- **SEO, GEO & Sitemap:** Gunakan `src/lib/seo.ts` + `src/lib/components/SEO.svelte` di setiap route; pertahankan `/resume/` sebagai `noindex, follow` (dikecualikan dari `static/sitemap.xml`), jaga `!static/robots.txt` dan `!static/llms.txt` di `.gitignore`, dan pastikan `static/llms.txt` bebas nomor HP/PII.
- **Release & Scanner Hygiene:** Sinkronkan `package.json`, `package-lock.json`, dan `CHANGELOG.md` sebelum tagging rilis; `.gitleaks.toml` hanya mengecualikan direktori cache/build gitignored (`graphify-out/`, `.svelte-kit/`, `build/`, `.vercel/`).
- **Vaultra Memory (`repo_name`):** Selalu gunakan `kevinap29-github-portofolio` saat memanggil `memory_search`, `memory_list`, atau `memory_store`.
