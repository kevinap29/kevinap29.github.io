import fs from 'fs';
import path from 'path';

const baseUrl = 'https://kevinap29.github.io';
const routesDir = './src/routes';
const projectsDir = './src/lib/data/projects';
const journalsDir = './src/lib/data/journals';

// Keep noindex routes out of sitemap.xml to prevent Google Search Console warnings
const EXCLUDED_ROUTES = new Set(['/resume/']);

function formatIsoDate(date) {
	return date.toISOString().slice(0, 10);
}

function getFileLastMod(filePath) {
	try {
		return formatIsoDate(fs.statSync(filePath).mtime);
	} catch {
		return formatIsoDate(new Date());
	}
}

function getLatestDirLastMod(dirPath) {
	if (!fs.existsSync(dirPath)) return formatIsoDate(new Date());
	let latestMs = 0;
	for (const file of fs.readdirSync(dirPath)) {
		const fullPath = path.join(dirPath, file);
		try {
			const stat = fs.statSync(fullPath);
			if (stat.isFile() && stat.mtimeMs > latestMs) {
				latestMs = stat.mtimeMs;
			}
		} catch {
			// skip unreadable entries
		}
	}
	return formatIsoDate(latestMs > 0 ? new Date(latestMs) : new Date());
}

function normalizeRoute(routePath) {
	let route = routePath.replace(/\\/g, '/');
	if (route === '.' || route === './') return '/';
	if (route.endsWith('/index')) route = route.replace(/\/index$/, '');
	if (!route.startsWith('/')) route = '/' + route;
	if (route !== '/' && !route.endsWith('/')) route += '/';
	return route;
}

function getRoutes(dir, current = '') {
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	let urls = [];

	for (const entry of entries) {
		const fullPath = path.join(dir, entry.name);

		// Skip dynamic route segments (e.g. [slug]); they are expanded separately
		if (entry.isDirectory() && entry.name.includes('[') && entry.name.includes(']')) {
			continue;
		}

		const cleanSegment =
			entry.name.startsWith('(') && entry.name.endsWith(')')
				? '' // skip route groups
				: entry.name;

		const nextPath = path.join(current, cleanSegment);

		if (entry.isDirectory()) {
			urls = urls.concat(getRoutes(fullPath, nextPath));
		} else if (entry.name === '+page.svelte') {
			const normalized = normalizeRoute(current);
			if (!EXCLUDED_ROUTES.has(normalized)) {
				urls.push({ route: normalized, lastmod: getFileLastMod(fullPath) });
			}
		}
	}

	return urls;
}

function getProjectRoutes() {
	if (!fs.existsSync(projectsDir)) return [];

	return fs
		.readdirSync(projectsDir)
		.filter((file) => file.endsWith('.en.md'))
		.map((file) => file.replace(/\.en\.md$/, ''))
		.sort()
		.map((slug) => ({
			route: `/project/${slug}/`,
			lastmod: getFileLastMod(path.join(projectsDir, `${slug}.en.md`))
		}));
}

const latestProjectsMod = getLatestDirLastMod(projectsDir);
const latestJournalsMod = getLatestDirLastMod(journalsDir);

const staticRoutes = getRoutes(routesDir).map((entry) => {
	if (entry.route === '/' || entry.route === '/project/') {
		return {
			...entry,
			lastmod: entry.lastmod > latestProjectsMod ? entry.lastmod : latestProjectsMod
		};
	}
	if (entry.route === '/journal/') {
		return {
			...entry,
			lastmod: entry.lastmod > latestJournalsMod ? entry.lastmod : latestJournalsMod
		};
	}
	return entry;
});

const projectRoutes = getProjectRoutes();
const routeMap = new Map();
for (const entry of [...staticRoutes, ...projectRoutes]) {
	if (!routeMap.has(entry.route)) {
		routeMap.set(entry.route, entry);
	}
}
const allRoutes = [...routeMap.values()];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
	.map(
		({ route, lastmod }) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${route === '/' ? '1.0' : route.startsWith('/project/') && route !== '/project/' ? '0.6' : '0.8'}</priority>
  </url>`
	)
	.join('\n')}
</urlset>
`;

fs.writeFileSync('static/sitemap.xml', xml);
console.log(`✅ sitemap.xml generated with ${allRoutes.length} URLs`);
