import { type ProjectData } from '../schema';
import { generateSlug } from '$lib/utils';

const initialProjects: ProjectData[] = [
	{
		url: `https://www.gj-energi.co.id/`,
		image: `/img/gje-compro.png`,
		name: `Website Company Profile`,
		descKey: 'project_gje_desc',
		dateCreated: new Date(2021, 9, 7, 0, 0, 0),
		dateFinished: new Date(2021, 9, 21, 0, 0, 0),
		type: 'public',
		tags: ['PHP', 'Laravel', 'Bootstrap']
	},
	{
		url: `https://rapidapi.com/kevinagustiansyah298-RSbcaTc-IDi/api/top-instagram-hashtag`,
		image: `/img/tophashtags-rapidapi.png`,
		name: `Top Hashtags API`,
		descKey: 'project_tophashtags_desc',
		dateCreated: new Date(2021, 11, 6, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['Node.js', 'Javascript', 'RapidAPI']
	},
	{
		url: `#`,
		image: `/img/erp-ciptapapan.png`,
		name: `Sistem ERP PT. Ciptapapan Dinamika`,
		descKey: 'project_erp_desc',
		dateCreated: new Date(2022, 10, 10, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'private',
		tags: ['.NET', 'C#', 'SQL Server', 'Power BI', 'Bootstrap']
	},
	{
		url: `https://string-formatter.vercel.app`,
		image: `/img/string-formatter.png`,
		name: `String Formatter`,
		descKey: 'project_formatter_desc',
		dateCreated: new Date(2023, 2, 28, 0, 0, 0),
		dateFinished: new Date(2023, 3, 15, 0, 0, 0),
		type: 'public',
		tags: ['Javascript', 'SvelteKit', 'Tailwind CSS']
	},
	{
		url: `#`,
		image: `/img/microservices-ciptapapan.png`,
		name: `Microservices PT. Ciptapapan Dinamika`,
		descKey: 'project_microservices_desc',
		dateCreated: new Date(2022, 10, 10, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'private',
		tags: ['.NET', 'C#', 'Microservices', 'RabbitMQ']
	},
	{
		url: `#`,
		image: `/img/hangfire-ciptapapan.png`,
		name: `Hangfire (Cron Jobs) PT. Ciptapapan Dinamika`,
		descKey: 'project_hangfire_desc',
		dateCreated: new Date(2022, 10, 10, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'private',
		tags: ['.NET', 'C#', 'Hangfire', 'SQL Server']
	},
	{
		url: `https://kevinap29.github.io`,
		image: `/img/web-portofolio.png`,
		name: `Web Portofolio`,
		descKey: 'project_portofolio_desc',
		dateCreated: new Date(2024, 6, 8, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['SvelteKit', 'Tailwind CSS', 'TypeScript']
	},
	{
		url: `https://rapidapi.com/kevinagustiansyah298-RSbcaTc-IDi/api/decode-nik-dan-kk`,
		image: `/img/decode-nik-kk.png`,
		name: `Decode NIK & KK API`,
		descKey: 'project_nik_desc',
		dateCreated: new Date(2021, 11, 6, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['Node.js', 'Javascript', 'API']
	},
	{
		url: `https://rapidapi.com/kevinagustiansyah298-RSbcaTc-IDi/api/sky-scrapper3`,
		image: `/img/skyscrapper-rapidapi.png`,
		name: `Sky Scrapper API`,
		descKey: 'project_sky_desc',
		dateCreated: new Date(2025, 8, 16, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['Node.js', 'Javascript', 'Web Scraping']
	},
	{
		url: `https://play.google.com/store/apps/details?id=com.mainapidev.top_hashtags`,
		image: `/img/tophashtags-app.png`,
		name: `Top Hashtags App`,
		descKey: 'project_tophashtags_app_desc',
		dateCreated: new Date(2025, 9, 18, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['MAUI Blazor Hybrid', 'MudBlazor', 'Android'],
		gallery: ['/img/tophashtags-app.png', '/img/tophashtags-rapidapi.png']
	},
	{
		url: `https://rapidapi.com/kevinagustiansyah298-RSbcaTc-IDi/api/all-in-one-validator-api`,
		image: `/img/allinone-validator.png`,
		name: `All In One Validator API`,
		descKey: 'project_validator_desc',
		dateCreated: new Date(2025, 9, 5, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['Node.js', 'Javascript', 'API']
	},
	{
		url: `https://mainapidev.vercel.app/`,
		image: `/img/mainapidev.png`,
		name: `@mainapidev`,
		descKey: 'project_mainapidev_desc',
		dateCreated: new Date(2025, 6, 26, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['SvelteKit', 'Svelte 5', 'TypeScript', 'Tailwind CSS', 'Shadcn Svelte', 'Paraglide JS'],
		gallery: [
			'/img/mainapidev.png',
			'/img/tophashtags-rapidapi.png',
			'/img/decode-nik-kk.png',
			'/img/skyscrapper-rapidapi.png',
			'/img/allinone-validator.png'
		]
	},
	{
		url: `https://nurulfitri.vercel.app/`,
		image: `/img/portofolio-nurulfitri.png`,
		name: `Portfolio Nurul Fitri`,
		descKey: 'project_nurulfitri_desc',
		dateCreated: new Date(2026, 3, 28, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['SvelteKit', 'TypeScript', 'Tailwind CSS', 'Paraglide JS']
	},
	{
		url: `https://github.com/kevinap29/antigravity-custom-agents`,
		image: `/img/antigravity-custom-agents.png`,
		name: `Antigravity Custom Agents`,
		descKey: 'project_antigravity_agents_desc',
		dateCreated: new Date(2026, 10, 23, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['AI Agents', 'SDLC', 'Antigravity', 'PowerShell', 'Bash', '.NET Core', 'SvelteKit']
	},
	{
		url: `https://sveltstart-ai.mainapidev.web.id`,
		image: `/img/sveltestart-ai.png`,
		name: `SveltStart AI`,
		slug: 'sveltestart-ai',
		descKey: 'project_sveltestart_ai_desc',
		dateCreated: new Date(2026, 9, 31, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['SvelteKit', 'Svelte 5', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Drizzle ORM', 'AI']
	},
	{
		url: `https://github.com/kevinap29/sievra`,
		image: `/img/sievra.png`,
		name: `Sievra`,
		descKey: 'project_sievra_desc',
		dateCreated: new Date(2026, 11, 11, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['.NET 10', 'C#', 'MAUI Blazor Hybrid', 'rclone', 'Windows', 'Velopack']
	},
	{
		url: `https://kevinap29.github.io/haspra/`,
		image: `/img/haspra.png`,
		name: `Haspra`,
		descKey: 'project_haspra_desc',
		dateCreated: new Date(2026, 11, 17, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['.NET 10', 'C#', 'MCP', 'OAuth 2.1', 'SQLite', 'SvelteKit']
	},
	{
		url: `https://kevinap29.github.io/vaultra/`,
		image: `/img/vaultra.png`,
		name: `Vaultra MCP`,
		slug: 'vaultra',
		descKey: 'project_vaultra_desc',
		dateCreated: new Date(2026, 11, 25, 0, 0, 0),
		dateFinished: 'Sekarang',
		type: 'public',
		tags: ['.NET 10', 'C#', 'MCP', 'SQLite', 'Qdrant', 'Obsidian', 'ONNX', 'OAuth 2.1', 'SvelteKit']
	}
];

// Generate slugs automatically
const projectsWithSlugs = initialProjects.map((p) => ({
	...p,
	slug: p.slug ?? generateSlug(p.name)
})) as ProjectData[];

export const projectsData = {
	get all() {
		return projectsWithSlugs;
	}
};

const featuredProjectSlugs = [
	'haspra',
	'vaultra',
	'sveltestart-ai',
	'sievra',
	'top-hashtags-app',
	'web-portofolio'
] as const;

export const featuredProjects = featuredProjectSlugs
	.map((slug) => projectsWithSlugs.find((project) => project.slug === slug))
	.filter((project): project is ProjectData => project !== undefined);
