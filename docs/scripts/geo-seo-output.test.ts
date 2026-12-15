import { verifyGeoSeoOutput } from '@humanspeak/docs-kit/scripts/geo-seo'
import { test } from 'node:test'
import { docsConfig } from '../src/lib/docs-config.js'

test('generated discovery files cover the published documentation', async () => {
    await verifyGeoSeoOutput({
        siteUrl: docsConfig.url,
        requireExampleMirrors: true
    })
})
