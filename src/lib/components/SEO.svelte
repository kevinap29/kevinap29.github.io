<script lang="ts">
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { i18n } from '$lib/i18n.svelte';
	import {
		serializeJsonLd,
		SITE_NAME,
		toAbsoluteUrl,
		toCanonicalUrl,
		type JsonLdNode
	} from '$lib/seo';

	let {
		title,
		description,
		image,
		imageAlt,
		keywords,
		websiteName = 'Kevin Agustiansyah',
		type = 'website',
		noindex = false,
		jsonLd
	}: {
		title?: string;
		description?: string;
		image?: string;
		imageAlt?: string;
		keywords?: string;
		websiteName?: string;
		type?: 'website' | 'article' | 'profile';
		noindex?: boolean;
		jsonLd?: JsonLdNode | JsonLdNode[];
	} = $props();

	const fullTitle = $derived(title ? `${title} | ${websiteName}` : websiteName);
	const imageUrl = $derived(image ? toAbsoluteUrl(image, base) : null);
	const resolvedImageAlt = $derived(imageAlt || fullTitle);
	const canonicalUrl = $derived(toCanonicalUrl(page.url.pathname));
	const robotsContent = $derived(
		noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'
	);
	const ogLocale = $derived(i18n.current === 'id' ? 'id_ID' : 'en_US');
	const ogLocaleAlternate = $derived(i18n.current === 'id' ? 'en_US' : 'id_ID');
	const jsonLdTags = $derived(jsonLd ? serializeJsonLd(jsonLd) : '');
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="robots" content={robotsContent} />
	{#if description}
		<meta name="description" content={description} />
		<meta property="og:description" content={description} />
		<meta name="twitter:description" content={description} />
	{/if}
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}

	<!-- Canonical -->
	<link rel="canonical" href={canonicalUrl} />

	<!-- Open Graph -->
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:type" content={type} />
	<meta property="og:locale" content={ogLocale} />
	<meta property="og:locale:alternate" content={ogLocaleAlternate} />
	{#if imageUrl}
		<meta property="og:image" content={imageUrl} />
		<meta property="og:image:alt" content={resolvedImageAlt} />
	{/if}

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	{#if imageUrl}
		<meta name="twitter:image" content={imageUrl} />
		<meta name="twitter:image:alt" content={resolvedImageAlt} />
	{/if}

	{#if jsonLdTags}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD is serialized and escaped via serializeJsonLd -->
		{@html jsonLdTags}
	{/if}
</svelte:head>
