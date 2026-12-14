<script lang="ts">
    import { browser } from '$app/env'
    import { afterNavigate } from '$app/navigation'
    import { page } from '$app/state'
    import '@fontsource-variable/inter/index.css'
    import '@fontsource-variable/jetbrains-mono/index.css'
    import { DocsLayoutV2, PagerV2, type PagerItem } from '@humanspeak/docs-kit'
    import posthog from 'posthog-js'
    import favicon from '#lib/assets/logo.svg'
    import { docsConfig } from '#lib/docs-config.js'
    import { docsSections, scopedPropsLoveAndRespect } from '#lib/docsNav.js'
    import sitemapManifest from '#lib/sitemap-manifest.json'
    import rootPkg from '../../../../package.json'

    const PKG_VERSION = rootPkg.version
    const { children, data } = $props()

    const docPagerItems: PagerItem[] = docsSections
        .flatMap((section) => section.items)
        .map((item) => ({
            href: item.href,
            label: item.title
        }))

    // FAQPage JSON-LD is emitted only on the /docs root so the package-level
    // questions live on the highest-authority doc URL.
    const scopedPropsFaqs: { q: string; a: string }[] = [
        {
            q: 'What does scoped:class do?',
            a: 'scoped:class is a preprocessor directive for component tags. It rewrites an explicit scoped prop into a normal prop value that includes the parent component CSS scope hash.'
        },
        {
            q: 'Does plain class on a component become scoped automatically?',
            a: 'No. Plain class keeps normal Svelte component semantics. Use scoped:class only when the parent is intentionally sending one of its own scoped classes through a child prop.'
        },
        {
            q: 'Can I use prop aliases like scoped:internalClass?',
            a: 'Yes. The directive targets the prop name after scoped:. A child component still decides where that prop is applied.'
        },
        {
            q: 'Does it work with SSR?',
            a: 'Yes. Literal scoped props are rewritten before Svelte compiles server and client output, so the scoped class is present in SSR HTML instead of appearing after hydration.'
        }
    ]

    afterNavigate(({ shallow, type }) => {
        if (shallow && type === 'goto') return

        if (browser) {
            posthog.capture('doc_page_viewed', {
                pathname: page.url.pathname,
                slug: page.url.pathname.replace(/^\/docs\/?/, '') || 'index',
                title: (page.data?.title as string | undefined) ?? undefined
            })
        }
    })
</script>

<DocsLayoutV2
    config={docsConfig}
    {favicon}
    sections={docsSections}
    otherProjects={data.otherProjects}
    loveAndRespect={scopedPropsLoveAndRespect}
    version={PKG_VERSION}
    nav={[
        { label: 'docs', href: '/docs' },
        { label: 'examples', href: '/examples' }
    ]}
    siteUrl={docsConfig.url}
    faqs={scopedPropsFaqs}
    faqRoute="/docs"
    sitemapManifest={sitemapManifest as Record<string, string>}
>
    {@render children()}
    {#snippet pager()}
        <PagerV2
            items={docPagerItems}
            counterLabel="doc"
            ariaLabel="Documentation pagination"
            wrap={false}
        />
    {/snippet}
</DocsLayoutV2>
