import DOMPurify from 'isomorphic-dompurify';
import matter from 'gray-matter';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { featuredProjects, projectsData } from '$lib/data/store/project-store.svelte';
import {
	buildHomeJsonLd,
	buildProjectDetailJsonLd,
	serializeJsonLd,
	toCanonicalUrl
} from '$lib/seo';
import { isActiveRoute, normalizePath } from '$lib/utils';

describe('project content', () => {
	it('keeps project metadata in the canonical project store', () => {
		const projectSlugs = projectsData.all.map((project) => project.slug);

		expect(new Set(projectSlugs).size).toBe(projectSlugs.length);

		for (const slug of projectSlugs) {
			for (const language of ['en', 'id']) {
				const content = readFileSync(
					resolve('src/lib/data/projects', `${slug}.${language}.md`),
					'utf8'
				);

				expect(content.trimStart().startsWith('---')).toBe(false);
			}
		}
	});
});

describe('Markdown Hardening', () => {
	it('sanitizes malicious script tags from rendered HTML', () => {
		const dirtyHtml =
			'<p>Safe content</p><script>alert("xss")</script><img src="x" onerror="alert(1)">';
		const cleanHtml = DOMPurify.sanitize(dirtyHtml);
		expect(cleanHtml).not.toContain('<script>');
		expect(cleanHtml).not.toContain('onerror');
		expect(cleanHtml).toContain('<p>Safe content</p>');
	});
});

describe('Route Matching & i18n Parity', () => {
	it('normalizes trailing slashes when matching active navigation routes', () => {
		expect(normalizePath('/')).toBe('/');
		expect(normalizePath('/about/')).toBe('/about');
		expect(isActiveRoute('/about/', '/about')).toBe(true);
		expect(isActiveRoute('/sub/project/', '/sub/project')).toBe(true);
		expect(isActiveRoute('/project/', '/about')).toBe(false);
	});

	it('keeps identical translation keys between en and id message files', () => {
		const en = JSON.parse(readFileSync(resolve('messages/en.json'), 'utf8')) as Record<
			string,
			string
		>;
		const id = JSON.parse(readFileSync(resolve('messages/id.json'), 'utf8')) as Record<
			string,
			string
		>;

		expect(Object.keys(en).sort()).toEqual(Object.keys(id).sort());
	});

	it('keeps Vaultra launch journal frontmatter titles synced with messages JSON', () => {
		const en = JSON.parse(readFileSync(resolve('messages/en.json'), 'utf8')) as Record<
			string,
			string
		>;
		const id = JSON.parse(readFileSync(resolve('messages/id.json'), 'utf8')) as Record<
			string,
			string
		>;

		const enJournal = matter(readFileSync(resolve('src/lib/data/journals/vaultra.en.md'), 'utf8'));
		const idJournal = matter(readFileSync(resolve('src/lib/data/journals/vaultra.id.md'), 'utf8'));

		expect(enJournal.data.title).toBe(en.journal_vaultra_title);
		expect(idJournal.data.title).toBe(id.journal_vaultra_title);
	});
});

describe('SEO & GEO Invariants', () => {
	it('promotes Vaultra in featured projects and exposes canonical JSON-LD builders', () => {
		const featuredSlugs = featuredProjects.map((p) => p.slug);
		expect(featuredSlugs).toContain('vaultra');
		expect(featuredSlugs).toContain('haspra');
		expect(featuredSlugs).not.toContain('mainapidev');

		expect(toCanonicalUrl('/')).toBe('https://kevinap29.github.io/');
		expect(toCanonicalUrl('/project/vaultra')).toBe('https://kevinap29.github.io/project/vaultra/');

		const escaped = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
		expect(escaped).not.toContain('</script><script>');
		expect(escaped).toContain('\\u003c/script>');

		const homeSchemas = buildHomeJsonLd({ description: 'Portfolio description' });
		expect(homeSchemas.map((node) => node['@type'])).toEqual(['ProfilePage', 'WebSite']);

		const vaultraProject = projectsData.all.find((p) => p.slug === 'vaultra');
		expect(vaultraProject).toBeDefined();
		const detailSchemas = buildProjectDetailJsonLd({
			homeLabel: 'Home',
			projectsLabel: 'Projects',
			project: vaultraProject!,
			description: 'Vaultra MCP vault'
		});
		expect(detailSchemas[0]['@type']).toBe('SoftwareSourceCode');
		expect(detailSchemas[0].dateCreated).toBe('2026-12-25');
		expect(detailSchemas[0].codeRepository).toBe('https://github.com/kevinap29/vaultra');
		expect(detailSchemas[1]['@type']).toBe('BreadcrumbList');
	});

	it('maintains robots.txt sitemaps, llms.txt discovery, and noindex exclusion in sitemap.xml', () => {
		const robots = readFileSync(resolve('static/robots.txt'), 'utf8');
		expect(robots).toContain('Sitemap: https://kevinap29.github.io/sitemap.xml');
		expect(robots).toContain('Sitemap: https://kevinap29.github.io/haspra/sitemap.xml');
		expect(robots).toContain('Sitemap: https://kevinap29.github.io/vaultra/sitemap.xml');

		const llms = readFileSync(resolve('static/llms.txt'), 'utf8');
		expect(llms.startsWith('# Kevin Agustiansyah Putra')).toBe(true);
		expect(llms).toContain('https://kevinap29.github.io/project/vaultra/');
		expect(llms).toContain('https://kevinap29.github.io/vaultra/');
		expect(llms).not.toContain('+62 895');

		const sitemap = readFileSync(resolve('static/sitemap.xml'), 'utf8');
		expect(sitemap).toContain('<loc>https://kevinap29.github.io/project/vaultra/</loc>');
		expect(sitemap).toContain('<lastmod>');
		expect(sitemap).not.toContain('/resume/');
	});
});
