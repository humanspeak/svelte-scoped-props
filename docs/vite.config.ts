import { docsKitRehypePlugins } from '@humanspeak/docs-kit/mdsvex'
import { docsKitVitePlugins } from '@humanspeak/docs-kit/vite'
import { svelteMotionOptimize } from '@humanspeak/svelte-motion/vite'
import { scopedProps } from '@humanspeak/svelte-scoped-props'
import { paraglideVitePlugin } from '@inlang/paraglide-js'
import adapter from '@sveltejs/adapter-cloudflare'
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { mdsvex } from 'mdsvex'
// import path from 'node:path'
// import { fileURLToPath } from 'node:url'
import { playwright } from '@vitest/browser-playwright'
import { createHighlighter } from 'shiki'
import type { PreprocessorGroup } from 'svelte/compiler'
import devtoolsJson from 'vite-plugin-devtools-json'
import { defineConfig } from 'vitest/config'

import { docsConfig } from './src/lib/docs-config'

// const __filename = fileURLToPath(import.meta.url)

// IndexNow submission key for THIS site. IndexNow keys are public by
// protocol design (the key is served verbatim at `/<key>.txt`), so inlining
// it here — matching svelte-markdown's pattern — is intentional, not a leak.
// This UUID is unique to scoped.svelte.page; do not copy it to sibling repos.
const indexNowKey = '34c0a202-56db-44a1-8776-146bc8ff8e99'

// Create highlighter instance
const highlighter = await createHighlighter({
    themes: ['github-light', 'one-dark-pro'],
    langs: ['javascript', 'typescript', 'svelte', 'html', 'css', 'json', 'bash', 'shell']
})

const scopedPropsPreprocess = scopedProps({
    runtimeModule: '@humanspeak/svelte-scoped-props/runtime'
})

const scopedPropsSvelteOnly: PreprocessorGroup = {
    name: 'svelte-scoped-props-docs',
    markup(options) {
        if (!options.filename?.endsWith('.svelte')) return undefined

        return scopedPropsPreprocess.markup?.(options)
    }
}

export default defineConfig({
    plugins: [
        ...docsKitVitePlugins({
            config: docsConfig,
            exampleMirrors: {
                sourceBaseUrl: 'https://github.com/humanspeak/svelte-scoped-props/blob/main/docs'
            },
            blogMirrors: false,
            llms: {
                prepend: 'llms-positioning.md'
            },
            indexNow: {
                key: indexNowKey,
                productionMode: 'indexnow',
                failOnError: false
            }
        }),
        svelteMotionOptimize(),
        tailwindcss(),
        sveltekit({
            // Consult https://svelte.dev/docs/kit/integrations
            // for more information about preprocessors
            preprocess: [
                scopedPropsSvelteOnly,
                vitePreprocess(),
                mdsvex({
                    rehypePlugins: [...docsKitRehypePlugins],
                    highlight: {
                        highlighter: async (code, lang, meta = '') => {
                            lang ??= 'text'
                            const lightHtml = highlighter.codeToHtml(code, {
                                lang,
                                theme: 'github-light'
                            })
                            const darkHtml = highlighter.codeToHtml(code, {
                                lang,
                                theme: 'one-dark-pro'
                            })

                            const titleMatch = meta?.match(/title="([^"]+)"/)
                            const title = titleMatch ? ` data-title="${titleMatch[1]}"` : ''
                            const codeBase64 = Buffer.from(code).toString('base64')

                            const combinedHtml = `
                        <div class="shiki-container" data-lang="${lang}" data-code="${codeBase64}"${title}>
                            <div class="shiki-light">${lightHtml}</div>
                            <div class="shiki-dark">${darkHtml}</div>
                        </div>
                    `

                            return `{@html ${JSON.stringify(combinedHtml)}}`
                        }
                    }
                })
            ],
            extensions: ['.svelte', '.svx'],
            // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
            // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
            // See https://svelte.dev/docs/kit/adapters for more information about adapters.
            adapter: adapter(),
            paths: {
                relative: false
            },
            csp: {
                mode: 'hash',
                directives: {
                    'default-src': ['self'],
                    'script-src': [
                        'self',
                        'https://*.ahrefs.com',
                        'https://*.posthog.com',
                        'https://j.svelte.page',
                        'unsafe-inline'
                    ],
                    'style-src': ['self', 'unsafe-inline'],
                    'img-src': ['self', 'data:', 'https:'],
                    'font-src': ['self', 'data:'],
                    'worker-src': ['self', 'blob:'],
                    'connect-src': [
                        'self',
                        'https://analytics.ahrefs.com',
                        'https://*.posthog.com',
                        'https://j.svelte.page',
                        'ws://localhost:*',
                        'ws://127.0.0.1:*'
                    ],
                    'frame-ancestors': ['none'],
                    'form-action': ['self'],
                    'base-uri': ['self'],
                    'upgrade-insecure-requests': true
                }
            }
        }),
        devtoolsJson(),
        paraglideVitePlugin({
            project: './project.inlang',
            outdir: './src/lib/paraglide',
            emitTsDeclarations: true,
            strategy: ['url', 'cookie', 'baseLocale'],
            disableAsyncLocalStorage: true
        })
    ],
    // docs-kit and the workspace package ship .svelte/source entrypoints that
    // should be compiled by vite-plugin-svelte. If Vite pre-bundles docs-kit
    // the scoped <style> blocks get stripped and every dk-* class falls back to
    // unstyled `display: block` — the header collapses, the footer collapses,
    // etc. If Vite pre-bundles @humanspeak/svelte-motion, pnpm can resolve the
    // nested docs-kit dependency instead of this workspace package in dev.
    //
    // The transitive satori deps must also stay out of optimizeDeps because
    // rolldown (Vite 8's bundler) can't process the native @resvg bindings.
    optimizeDeps: {
        exclude: [
            '@humanspeak/docs-kit',
            '@humanspeak/svelte-motion',
            '@humanspeak/svelte-satori-fix',
            '@resvg/resvg-js',
            'satori',
            'satori-html'
        ]
    },
    ssr: {
        noExternal: ['flubber']
    },
    server: { port: 8321 },
    // With pnpm workspace linking, no manual alias is required
    test: {
        expect: { requireAssertions: true },
        projects: [
            {
                extends: './vite.config.ts',
                test: {
                    name: 'client',
                    browser: {
                        enabled: true,
                        provider: playwright(),
                        instances: [{ browser: 'chromium' }]
                    },
                    include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
                    exclude: ['src/lib/server/**'],
                    setupFiles: ['./vitest-setup-client.ts']
                }
            },
            {
                extends: './vite.config.ts',
                test: {
                    name: 'server',
                    environment: 'node',
                    include: ['src/**/*.{test,spec}.{js,ts}'],
                    exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
                }
            }
        ]
    }
})
