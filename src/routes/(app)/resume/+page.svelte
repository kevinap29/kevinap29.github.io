<script lang="ts">
	import { i18n } from '$lib/i18n.svelte';
	import { projectsData } from '$lib/data/store/project-store.svelte';
	import { Button } from '$lib/components/ui/button';
	import { m } from '$lib/paraglide/messages';
	import type { MessageFunction } from '$lib/types/messages';
	import { FileDown, Mail, Phone } from '@lucide/svelte';
	import { GitHub, LinkedIn } from '$lib/components/icons';
	import Reveal from '$lib/components/Reveal.svelte';

	let { data } = $props();
	let name = $derived(data.websiteName);
	let title = $derived(data.jobTitle);
	let email = $derived(data.email);
	let phone = $derived(data.phone);
	let socials = $derived(data.socials);
	let websiteName = $derived(data.websiteName);

	const keahlian = [
		'.NET 10 / .NET Core',
		'C#',
		'ASP.NET',
		'MAUI Blazor Hybrid',
		'TypeScript',
		'JavaScript',
		'SvelteKit',
		'Node.js',
		'SQL Server',
		'SQLite',
		'PostgreSQL',
		'MySQL',
		'Tailwind CSS',
		'Laravel'
	];

	const alat = [
		'REST API',
		'EF Core & LINQ',
		'Hangfire',
		'RabbitMQ',
		'Power BI',
		'Crystal Report',
		'Drizzle ORM',
		'Git & GitHub',
		'Vercel',
		'MCP'
	];

	// Experience Data (Reactive & Localized)
	const experience = $derived([
		{
			company: 'PT. Ciptapapan Dinamika',
			role: 'Web Programmer',
			period: i18n.current === 'id' ? '2022 - Sekarang' : '2022 - Present',
			bullets: [
				m.resume_exp_ciptapapan_b1({}, { locale: i18n.current }),
				m.resume_exp_ciptapapan_b2({}, { locale: i18n.current }),
				m.resume_exp_ciptapapan_b3({}, { locale: i18n.current }),
				m.resume_exp_ciptapapan_b4({}, { locale: i18n.current })
			]
		},
		{
			company: 'PT. Astra Motor Palembang',
			role: 'Admin CRM',
			period: '2021 - 2022',
			bullets: [
				m.resume_exp_astra_b1({}, { locale: i18n.current }),
				m.resume_exp_astra_b2({}, { locale: i18n.current })
			]
		},
		{
			company: 'Freelance',
			role: 'Web Developer',
			period: '2021',
			bullets: [m.resume_exp_freelance_b1({}, { locale: i18n.current })]
		}
	]);

	// Education Data (Reactive & Localized)
	const education = $derived([
		{
			school: 'STMIK Palcomtech (ITB Palcomtech)',
			degree: i18n.current === 'id' ? 'S1 Sistem Informasi' : 'Bachelor of Information Systems',
			period: '2017 - 2021',
			desc: m.resume_edu_desc({}, { locale: i18n.current })
		}
	]);

	const excludedResumeProjectSlugs = new Set(['portfolio-nurul-fitri']);

	const featuredProjects = $derived(
		projectsData.all
			.filter((p) => p.type === 'public' && !excludedResumeProjectSlugs.has(p.slug ?? ''))
			.sort((a, b) => b.dateCreated.getTime() - a.dateCreated.getTime())
			.slice(0, 6)
	);

	function formatDisplayUrl(url: string): string {
		if (url.includes('play.google.com/store/apps/details')) {
			return 'play.google.com/store (Top Hashtags)';
		}
		const rapidApiMatch = url.match(/rapidapi\.com\/[^/]+\/api\/([^/?#]+)/);
		if (rapidApiMatch) {
			return `rapidapi.com/api/${rapidApiMatch[1]}`;
		}
		return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
	}

	function printResume() {
		window.print();
	}
</script>

<svelte:head>
	<title>{m.nav_resume({}, { locale: i18n.current })} | {websiteName}</title>
	<meta name="description" content={m.resume_profile({}, { locale: i18n.current })} />
	<meta name="keywords" content="Kevin,Agustiansyah,Putra,resume" />
	<meta
		property="og:title"
		content={`${m.nav_resume({}, { locale: i18n.current })} | ${websiteName}`}
	/>
	<meta property="og:description" content={m.resume_profile({}, { locale: i18n.current })} />
	<meta name="robots" content="noindex" />
</svelte:head>

<div
	class="max-w-[21cm] mx-auto bg-white text-black p-[0.6cm] sm:p-[0.8cm] shadow-2xl print:shadow-none print:px-[1.2cm] print:py-[1cm] print:max-w-none print:w-full print:h-auto flex flex-col font-sans overflow-hidden print:overflow-visible min-h-screen sm:min-h-0 print:min-h-0"
>
	<Reveal delay={100} y={40}>
		<!-- Header Section -->
		<header
			class="flex flex-col sm:grid sm:grid-cols-3 print:flex print:flex-col print:items-center print:text-center gap-4 sm:gap-6 print:gap-1 items-start sm:items-end border-b-4 print:border-b-2 border-black pb-4 print:pb-2.5 mb-6 print:mb-3"
		>
			<div class="sm:col-span-2 space-y-1 print:space-y-0.5 w-full">
				<h1
					class="text-3xl sm:text-4xl print:text-2xl font-black uppercase tracking-tighter print:tracking-tight leading-none wrap-break-word"
				>
					{name}
				</h1>
				<div class="flex items-center print:justify-center gap-3">
					<p
						class="text-base sm:text-lg print:text-xs font-bold text-primary print:text-black tracking-[0.2em] print:tracking-widest uppercase"
					>
						{title}
					</p>
					<div class="h-px flex-1 bg-black/10 print:hidden"></div>
				</div>
			</div>

			<!-- Web Contact Block -->
			<div
				class="sm:col-span-1 print:hidden text-left sm:text-right text-[10px] space-y-0.5 font-bold tracking-wider text-gray-600 w-full"
			>
				<div class="flex sm:justify-end items-center gap-1.5">
					<a href={`mailto:${email}`} class="hover:text-black hover:underline lowercase">{email}</a>
					<Mail class="size-2.5 text-black shrink-0" />
				</div>
				<div class="flex sm:justify-end items-center gap-1.5">
					<a href={`tel:${phone.replace(/\s+/g, '')}`} class="hover:text-black hover:underline">
						{phone}
					</a>
					<Phone class="size-2.5 text-black shrink-0" />
				</div>
				<div class="flex sm:justify-end items-center gap-1.5">
					<a
						href={socials.linkedin}
						target="_blank"
						rel="noopener noreferrer"
						class="text-black underline lowercase"
					>
						{formatDisplayUrl(socials.linkedin)}
					</a>
					<LinkedIn class="size-2.5 text-black shrink-0" />
				</div>
				<div class="flex sm:justify-end items-center gap-1.5">
					<a
						href={socials.github}
						target="_blank"
						rel="noopener noreferrer"
						class="text-black underline lowercase"
					>
						{formatDisplayUrl(socials.github)}
					</a>
					<GitHub class="size-2.5 text-black shrink-0" />
				</div>
			</div>

			<!-- ATS Single-Line Print Contact Bar -->
			<div
				class="hidden print:flex flex-nowrap justify-center items-center gap-x-1.5 text-[8.5px] tracking-tight text-black pt-0.5 whitespace-nowrap"
			>
				<a href={`mailto:${email}`} class="text-black no-underline">{email}</a>
				<span aria-hidden="true">|</span>
				<span>{phone}</span>
				<span aria-hidden="true">|</span>
				<a href={socials.linkedin} class="text-black underline">
					{formatDisplayUrl(socials.linkedin)}
				</a>
				<span aria-hidden="true">|</span>
				<a href={socials.github} class="text-black underline">
					{formatDisplayUrl(socials.github)}
				</a>
			</div>
		</header>
	</Reveal>

	<!-- Summary -->
	<Reveal delay={200} y={20}>
		<section class="mb-8 print:mb-3.5">
			<div
				class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 print:mb-1.5"
			>
				<h2
					class="text-lg font-black uppercase tracking-widest bg-black text-white px-3 py-0.5 print:bg-transparent print:text-black print:px-0 print:py-0 print:pb-0.5 print:text-[11px] print:tracking-wider print:border-b print:border-black print:w-full"
				>
					{m.resume_profile({}, { locale: i18n.current })}
				</h2>
				<Button
					onclick={printResume}
					variant="outline"
					size="sm"
					class="no-print flex items-center gap-2"
				>
					<FileDown class="size-4" />
					{m.resume_generate_pdf({}, { locale: i18n.current })}
				</Button>
			</div>
			<p
				class="text-[12px] print:text-[9.5px] leading-relaxed print:leading-[1.4] font-medium print:font-normal text-gray-700 print:text-black"
			>
				{m.resume_summary({}, { locale: i18n.current })}
			</p>
		</section>
	</Reveal>

	<div
		class="flex flex-col sm:grid sm:grid-cols-3 print:flex print:flex-col gap-8 sm:gap-10 print:gap-3.5 flex-1 overflow-hidden print:overflow-visible"
	>
		<!-- Left Column on Web / Lower Sections on ATS Print: Education & Skills -->
		<aside class="flex flex-col space-y-8 print:space-y-3 print:order-2">
			<Reveal delay={300} y={20} class="print:order-2">
				<section class="space-y-4 print:space-y-1.5 print:break-inside-avoid">
					<h2
						class="text-xs font-black uppercase tracking-[0.3em] text-primary border-l-4 border-primary pl-2 print:border-l-0 print:border-b print:border-black print:pl-0 print:pb-0.5 print:text-black print:text-[11px] print:tracking-wider"
					>
						{m.resume_tech_stack({}, { locale: i18n.current })}
					</h2>
					<div class="flex flex-wrap gap-1 print:hidden">
						{#each keahlian as skill}
							<span class="text-[9px] font-bold uppercase px-1.5 py-0.5 border border-black">
								{skill}
							</span>
						{/each}
					</div>
					<p class="hidden print:block text-[9.5px] leading-[1.4] text-black">
						{keahlian.join(', ')}
					</p>
				</section>
			</Reveal>

			<Reveal delay={400} y={20} class="print:order-3">
				<section class="space-y-4 print:space-y-1.5 print:break-inside-avoid">
					<h2
						class="text-xs font-black uppercase tracking-[0.3em] text-primary border-l-4 border-primary pl-2 print:border-l-0 print:border-b print:border-black print:pl-0 print:pb-0.5 print:text-black print:text-[11px] print:tracking-wider"
					>
						{m.resume_infrastructure({}, { locale: i18n.current })}
					</h2>
					<div class="flex flex-wrap gap-1 print:hidden">
						{#each alat as tool}
							<span class="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-black text-white">
								{tool}
							</span>
						{/each}
					</div>
					<p class="hidden print:block text-[9.5px] leading-[1.4] text-black">
						{alat.join(', ')}
					</p>
				</section>
			</Reveal>

			<Reveal delay={500} y={20} class="print:order-1">
				<section class="space-y-4 print:space-y-1.5 print:break-inside-avoid">
					<h2
						class="text-xs font-black uppercase tracking-[0.3em] text-primary border-l-4 border-primary pl-2 print:border-l-0 print:border-b print:border-black print:pl-0 print:pb-0.5 print:text-black print:text-[11px] print:tracking-wider"
					>
						{m.resume_education({}, { locale: i18n.current })}
					</h2>
					{#each education as edu}
						<div
							class="space-y-1 print:space-y-0.5 relative pl-3 border-l border-gray-200 print:pl-0 print:border-l-0"
						>
							<div
								class="absolute left-[-3.5px] top-1 size-1.5 rounded-none bg-black print:hidden"
							></div>
							<div
								class="flex flex-col print:flex-row print:justify-between print:items-baseline gap-0.5"
							>
								<h3 class="font-bold text-[11px] print:text-[10.5px] leading-tight">
									{edu.school}
								</h3>
								<span class="hidden print:inline text-[9.5px] font-semibold text-black">
									{edu.period}
								</span>
							</div>
							<div
								class="flex justify-between items-center text-[8.5px] print:text-[9.5px] font-black print:font-semibold text-gray-500 print:text-black uppercase print:normal-case"
							>
								<span>{edu.degree}</span>
								<span class="print:hidden">{edu.period}</span>
							</div>
							<p
								class="text-[10px] print:text-[9.5px] leading-snug text-gray-600 print:text-black pt-0.5"
							>
								{edu.desc}
							</p>
						</div>
					{/each}
				</section>
			</Reveal>
		</aside>

		<!-- Right Column on Web / Primary Sections on ATS Print: Experience & Projects -->
		<main class="sm:col-span-2 space-y-8 print:space-y-3.5 print:order-1">
			<Reveal delay={600} y={20}>
				<section class="space-y-6 print:space-y-2.5">
					<h2
						class="text-xs font-black uppercase tracking-[0.3em] text-primary border-l-4 border-primary pl-2 print:border-l-0 print:border-b print:border-black print:pl-0 print:pb-0.5 print:text-black print:text-[11px] print:tracking-wider"
					>
						{m.resume_experience({}, { locale: i18n.current })}
					</h2>
					<div class="space-y-6 print:space-y-3">
						{#each experience as exp}
							<article
								class="space-y-2 print:space-y-1 relative pl-4 border-l-2 border-black/5 print:pl-0 print:border-l-0 print:break-inside-avoid"
							>
								<div
									class="absolute left-[-6px] top-1 size-2.5 border-2 border-black bg-white print:hidden"
								></div>
								<div
									class="flex flex-col sm:flex-row print:flex-row justify-between items-start sm:items-baseline print:items-baseline gap-1 sm:gap-2"
								>
									<div>
										<h3
											class="font-black text-lg print:text-[11px] leading-tight uppercase print:normal-case tracking-tight"
										>
											{exp.role}
											<span class="hidden print:inline font-semibold text-gray-700">
												— {exp.company}
											</span>
										</h3>
										<p
											class="font-bold text-primary text-[10px] uppercase tracking-widest print:hidden"
										>
											{exp.company}
										</p>
									</div>
									<span
										class="text-[9px] print:text-[9.5px] font-black print:font-semibold text-white print:text-black bg-black print:bg-transparent px-1.5 py-0.5 print:p-0 uppercase print:normal-case tracking-widest print:tracking-normal shrink-0"
									>
										{exp.period}
									</span>
								</div>
								<ul
									class="list-disc pl-4 space-y-1.5 print:space-y-1 text-[12px] print:text-[9.5px] leading-snug print:leading-[1.35] text-gray-700 print:text-black font-medium print:font-normal"
								>
									{#each exp.bullets as bullet}
										<li>{bullet}</li>
									{/each}
								</ul>
							</article>
						{/each}
					</div>
				</section>
			</Reveal>

			<Reveal delay={700} y={20}>
				<section class="space-y-6 print:space-y-2">
					<h2
						class="text-xs font-black uppercase tracking-[0.3em] text-primary border-l-4 border-primary pl-2 print:border-l-0 print:border-b print:border-black print:pl-0 print:pb-0.5 print:text-black print:text-[11px] print:tracking-wider"
					>
						{m.resume_projects({}, { locale: i18n.current })}
					</h2>
					<div
						class="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-1 gap-x-6 gap-y-4 print:gap-y-2"
					>
						{#each featuredProjects as project}
							<article class="space-y-1 print:space-y-0.5 print:break-inside-avoid">
								<div class="flex items-start justify-between gap-2">
									<h3
										class="font-black text-[10px] print:text-[10px] uppercase print:normal-case tracking-tight"
									>
										{project.name}
										{#if project.tags.length > 0}
											<span class="hidden print:inline font-normal text-[9px] text-gray-700">
												({project.tags.slice(0, 3).join(', ')})
											</span>
										{/if}
									</h3>
									{#if project.url !== '#'}
										<a
											href={project.url}
											target="_blank"
											rel="noopener noreferrer"
											class="text-[8px] font-black uppercase text-primary hover:underline print:hidden shrink-0"
										>
											Link
										</a>
										<a
											href={project.url}
											class="hidden print:inline text-[8.5px] text-black underline shrink-0"
										>
											{formatDisplayUrl(project.url)}
										</a>
									{/if}
								</div>
								<p
									class="text-[10px] print:text-[9.5px] leading-snug print:leading-[1.35] text-gray-500 print:text-black line-clamp-3 print:line-clamp-none"
								>
									{(m as unknown as Record<string, MessageFunction>)[project.descKey](
										{},
										{ locale: i18n.current }
									)}
								</p>
							</article>
						{/each}
					</div>
				</section>
			</Reveal>
		</main>
	</div>
</div>

<style>
	:global(body) {
		background-color: var(--muted);
	}

	@media print {
		:global(html, body, .bg-background, main) {
			background-color: white !important;
			color: black !important;
			print-color-adjust: exact;
			-webkit-print-color-adjust: exact;
		}
		:global(.container) {
			max-width: none !important;
			width: 100% !important;
			padding: 0 !important;
			margin: 0 !important;
		}
		:global(main.flex-1.container) {
			padding: 0 !important;
			margin: 0 !important;
			overflow: visible !important;
		}
		@page {
			margin: 0;
			size: A4;
		}
		:global(.no-print) {
			display: none !important;
		}
		/* Reset Reveal animations for print */
		:global([style*='opacity: 0']),
		:global([style*='opacity:0']) {
			opacity: 1 !important;
			transform: none !important;
		}
		:global(.transition-all) {
			transition: none !important;
		}
	}
</style>
