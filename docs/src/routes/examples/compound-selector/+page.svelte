<script lang="ts">
    import { getBreadcrumbContext } from '#lib/components/contexts/Breadcrumb/Breadcrumb.context.js'
    import { getSeoContext } from '#lib/components/contexts/Seo/Seo.context.js'
    import { demoCodeSample } from '#lib/demo-loaders.js'
    import { exampleSourceUrl } from '#lib/docs-config.js'
    import CompoundSelector from '#lib/examples/scoped-props/demos/CompoundSelector.svelte'
    import {
        CodeReferenceV2,
        ExampleV2,
        formatSheetLabel,
        type ExampleSection
    } from '@humanspeak/docs-kit'
    import BookOpen from '@lucide/svelte/icons/book-open'

    const breadcrumbs = getBreadcrumbContext()
    const seo = getSeoContext()
    if (breadcrumbs) {
        breadcrumbs.breadcrumbs = [
            { title: 'Examples', href: '/examples' },
            { title: 'Compound selectors' }
        ]
    }
    if (seo) {
        seo.title = 'Compound selectors | Examples | Svelte Scoped Props'
        seo.description =
            'A conditionally-added class gates a compound rule on the same child element, and the marker keeps the compound and combinator selectors alive.'
        seo.ogTitle = 'Compound selectors'
        seo.ogTagline = 'Compound and combinator scoped rules survive CSS pruning'
        seo.ogFeatures = ['scoped:class', 'Compound', 'Combinator', 'Marker']
        seo.ogSlug = 'examples-compound-selector'
    }

    const sections: ExampleSection[] = [
        {
            figId: 'FIG-001',
            tag: 'COMPOUND',
            title: { prefix: 'compound ', accent: 'selectors', end: '.' },
            description:
                "Toggling a conditionally-added class gates a compound rule (.page-rows.paged) on the same child element. The synthesized marker also keeps a descendant-combinator rule alive, so neither survives Svelte's unused-CSS pruning by accident.",
            snippet: defaultSection,
            codeSnippet: defaultCode,
            notes: docLinks,
            barCells: [
                { k: 'syntax', v: 'scoped:class' },
                { k: 'selector', v: 'compound' },
                { k: 'status', v: 'passing' }
            ],
            sourceUrl: exampleSourceUrl('scoped-props/demos/CompoundSelector.svelte')
        }
    ]
</script>

{#snippet defaultSection()}
    <CompoundSelector />
{/snippet}

{#snippet docLinks()}
    <ul>
        <li>
            <BookOpen />
            <span>
                Read <a
                    href="/docs/limits#selector-support"
                    class="underline decoration-border underline-offset-2 transition-colors hover:text-brand-600"
                    >Selector support in Limits</a
                >
                and
                <a
                    href="/docs/design-notes"
                    class="underline decoration-border underline-offset-2 transition-colors hover:text-brand-600"
                    >Design notes</a
                >.
            </span>
        </li>
    </ul>
{/snippet}

{#snippet defaultCode()}
    <CodeReferenceV2
        samples={[
            demoCodeSample(
                'scoped-props/demos/CompoundSelector.svelte',
                'compound-selector',
                'CompoundSelector.svelte'
            ),
            demoCodeSample(
                'scoped-props/demos/components/ChildCard.svelte',
                'compound-selector-child-card',
                'ChildCard.svelte'
            )
        ]}
        columns={2}
    />
{/snippet}

{#each sections as section, i (section.figId)}
    <ExampleV2
        figId={section.figId}
        tag={section.tag}
        title={section.title}
        description={section.description}
        mode={section.mode ?? 'live'}
        sheetLabel={formatSheetLabel(i, sections.length)}
        barCells={section.barCells}
        sourceUrl={section.sourceUrl}
        codeSnippet={section.codeSnippet}
        codeLabel="show code"
        notes={section.notes}
    >
        {@render section.snippet()}
    </ExampleV2>
{/each}
