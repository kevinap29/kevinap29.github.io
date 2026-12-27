import type { ProjectData } from '$lib/data/schema';

export const SITE_URL = 'https://kevinap29.github.io';
export const SITE_NAME = 'Kevin Agustiansyah Putra';
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON_SAME_AS = [
	'https://github.com/kevinap29',
	'https://www.linkedin.com/in/kevin-agustiansyah-9206041a3/',
	'https://mainapidev.web.id',
	'https://kevinap29.github.io/haspra/',
	'https://kevinap29.github.io/vaultra/'
] as const;

const PUBLIC_REPO_BY_SLUG: Record<string, string> = {
	haspra: 'https://github.com/kevinap29/haspra',
	vaultra: 'https://github.com/kevinap29/vaultra',
	sievra: 'https://github.com/kevinap29/sievra',
	'antigravity-custom-agents': 'https://github.com/kevinap29/antigravity-custom-agents',
	'web-portofolio': 'https://github.com/kevinap29/kevinap29.github.io',
	'portfolio-nurul-fitri': 'https://github.com/kevinap29/portofolio-nurulfitri'
};

export type JsonLdNode = Record<string, unknown>;

export function toCanonicalUrl(pathname: string): string {
	const raw = (pathname || '/').split(/[?#]/)[0] || '/';
	const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
	if (withLeading === '/') {
		return `${SITE_URL}/`;
	}
	const normalized = withLeading.replace(/\/+$/, '');
	return `${SITE_URL}${normalized}/`;
}

export function toAbsoluteUrl(pathOrUrl: string, basePath = ''): string {
	if (/^https?:\/\//i.test(pathOrUrl)) {
		return pathOrUrl;
	}
	const normalizedBase = basePath.startsWith('/') ? basePath.replace(/\/+$/, '') : '';
	const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
	return `${SITE_URL}${normalizedBase}${normalizedPath}`;
}

export function serializeJsonLd(jsonLd: JsonLdNode | JsonLdNode[]): string {
	const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
	return items
		.map((item) => {
			const safeJson = JSON.stringify(item)
				.replace(/</g, '\\u003c')
				.replace(/\u2028/g, '\\u2028')
				.replace(/\u2029/g, '\\u2029');
			return '<script type="application/ld+json">' + safeJson + '</' + 'script>';
		})
		.join('\n');
}

export function buildPersonSchema(opts: {
	name?: string;
	jobTitle?: string;
	image?: string;
	description?: string;
	knowsAbout?: string[];
}): JsonLdNode {
	const person: JsonLdNode = {
		'@type': 'Person',
		'@id': PERSON_ID,
		name: opts.name || SITE_NAME,
		alternateName: 'kevinap29',
		url: `${SITE_URL}/`,
		jobTitle: opts.jobTitle || 'Fullstack Developer',
		sameAs: [...PERSON_SAME_AS]
	};

	if (opts.image) {
		person.image = toAbsoluteUrl(opts.image);
	}
	if (opts.description) {
		person.description = opts.description;
	}
	if (opts.knowsAbout && opts.knowsAbout.length > 0) {
		person.knowsAbout = opts.knowsAbout;
	}

	return person;
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]): JsonLdNode {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: toCanonicalUrl(item.path)
		}))
	};
}

export function buildHomeJsonLd(opts: {
	description: string;
	image?: string;
	jobTitle?: string;
	knowsAbout?: string[];
}): JsonLdNode[] {
	const person = buildPersonSchema({
		description: opts.description,
		image: opts.image,
		jobTitle: opts.jobTitle,
		knowsAbout: opts.knowsAbout
	});

	return [
		{
			'@context': 'https://schema.org',
			'@type': 'ProfilePage',
			url: `${SITE_URL}/`,
			name: SITE_NAME,
			description: opts.description,
			mainEntity: person
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			'@id': WEBSITE_ID,
			url: `${SITE_URL}/`,
			name: SITE_NAME,
			description: opts.description,
			inLanguage: ['id-ID', 'en-US'],
			author: { '@id': PERSON_ID }
		}
	];
}

export function buildAboutJsonLd(opts: {
	homeLabel: string;
	title: string;
	description: string;
	image?: string;
	jobTitle?: string;
	knowsAbout: string[];
}): JsonLdNode[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'ProfilePage',
			url: toCanonicalUrl('/about/'),
			name: `${opts.title} | ${SITE_NAME}`,
			description: opts.description,
			mainEntity: buildPersonSchema({
				description: opts.description,
				image: opts.image,
				jobTitle: opts.jobTitle,
				knowsAbout: opts.knowsAbout
			})
		},
		buildBreadcrumbSchema([
			{ name: opts.homeLabel, path: '/' },
			{ name: opts.title, path: '/about/' }
		])
	];
}

export function buildProjectsCollectionJsonLd(opts: {
	homeLabel: string;
	title: string;
	description: string;
	projects: ProjectData[];
}): JsonLdNode[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			url: toCanonicalUrl('/project/'),
			name: `${opts.title} | ${SITE_NAME}`,
			description: opts.description,
			mainEntity: {
				'@type': 'ItemList',
				numberOfItems: opts.projects.length,
				itemListElement: opts.projects.map((project, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					name: project.name,
					url: toCanonicalUrl(`/project/${project.slug}/`)
				}))
			}
		},
		buildBreadcrumbSchema([
			{ name: opts.homeLabel, path: '/' },
			{ name: opts.title, path: '/project/' }
		])
	];
}

function formatLocalIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function buildProjectDetailJsonLd(opts: {
	homeLabel: string;
	projectsLabel: string;
	project: ProjectData;
	description: string;
}): JsonLdNode[] {
	const slug = opts.project.slug ?? '';
	const canonical = toCanonicalUrl(`/project/${slug}/`);
	const repoUrl =
		PUBLIC_REPO_BY_SLUG[slug] ||
		(opts.project.url.startsWith('https://github.com/') ? opts.project.url : undefined);
	const isOpenSourceRepo = Boolean(repoUrl);

	const softwareNode: JsonLdNode = {
		'@context': 'https://schema.org',
		'@type': isOpenSourceRepo ? 'SoftwareSourceCode' : 'SoftwareApplication',
		name: opts.project.name,
		description: opts.description,
		url: canonical,
		image: toAbsoluteUrl(opts.project.image),
		dateCreated: formatLocalIsoDate(opts.project.dateCreated),
		keywords: opts.project.tags.join(', '),
		author: {
			'@type': 'Person',
			'@id': PERSON_ID,
			name: SITE_NAME,
			url: `${SITE_URL}/`
		}
	};

	if (isOpenSourceRepo && repoUrl) {
		softwareNode.codeRepository = repoUrl;
		if (opts.project.url !== '#' && opts.project.url !== repoUrl) {
			softwareNode.sameAs = [opts.project.url];
		}
	} else {
		softwareNode.applicationCategory = 'DeveloperApplication';
		if (opts.project.url !== '#') {
			softwareNode.sameAs = [opts.project.url];
		}
	}

	return [
		softwareNode,
		buildBreadcrumbSchema([
			{ name: opts.homeLabel, path: '/' },
			{ name: opts.projectsLabel, path: '/project/' },
			{ name: opts.project.name, path: `/project/${slug}/` }
		])
	];
}

export function buildJournalCollectionJsonLd(opts: {
	homeLabel: string;
	title: string;
	description: string;
}): JsonLdNode[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'Blog',
			url: toCanonicalUrl('/journal/'),
			name: `${opts.title} | ${SITE_NAME}`,
			description: opts.description,
			author: {
				'@type': 'Person',
				'@id': PERSON_ID,
				name: SITE_NAME,
				url: `${SITE_URL}/`
			}
		},
		buildBreadcrumbSchema([
			{ name: opts.homeLabel, path: '/' },
			{ name: opts.title, path: '/journal/' }
		])
	];
}

export function buildContactJsonLd(opts: {
	homeLabel: string;
	title: string;
	description: string;
}): JsonLdNode[] {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'ContactPage',
			url: toCanonicalUrl('/contact/'),
			name: `${opts.title} | ${SITE_NAME}`,
			description: opts.description,
			mainEntity: {
				'@type': 'Person',
				'@id': PERSON_ID,
				name: SITE_NAME,
				url: `${SITE_URL}/`
			}
		},
		buildBreadcrumbSchema([
			{ name: opts.homeLabel, path: '/' },
			{ name: opts.title, path: '/contact/' }
		])
	];
}
