// Run 2026-11-29. Removes the link from every announcement and event whose link
// points at the old website (ramhal.com), the "לפרטים באתר" under the homepage
// poster. Never rerun.
//
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-61 DATABASE_URI="<production>" APP_ENV=development \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-11-29-drop-old-site-news-links.ts [--apply]
//
// Without --apply it lists the items it would change and stops.
import { getPayload } from 'payload'

import config from '../../src/payload.config.ts'
import { SKIP_STOREFRONT_REVALIDATION } from '../../src/collections/hooks/revalidateStorefront.ts'
import { parseDatabaseIdentity } from '../../src/lib/platform/diagnostics.ts'

try {
  process.loadEnvFile('.env')
} catch {
  // An operator can provide the variables through the process environment.
}

const OLD_SITE_HOSTS = new Set(['ramhal.com', 'www.ramhal.com'])
const NEWS_COLLECTIONS = ['announcements', 'events'] as const

function pointsAtOldSite(url: string | null | undefined): boolean {
  return Boolean(url && URL.canParse(url) && OLD_SITE_HOSTS.has(new URL(url).hostname))
}

async function main() {
  const apply = process.argv.slice(2).includes('--apply')
  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const payload = await getPayload({ config })
  for (const collection of NEWS_COLLECTIONS) {
    const { docs } = await payload.find({ collection, locale: 'all', pagination: false, depth: 0 })
    for (const doc of docs.filter((item) => pointsAtOldSite(item.link?.url))) {
      console.log(`${collection} ${doc.id} "${doc.displayTitle}": ${doc.link?.url}`)
      if (!apply) continue
      await payload.update({
        collection,
        id: doc.id,
        data: { link: { url: null } },
        context: SKIP_STOREFRONT_REVALIDATION,
      })
      for (const locale of ['he', 'en', 'fr'] as const) {
        await payload.update({ collection, id: doc.id, locale, data: { link: { label: null } }, context: SKIP_STOREFRONT_REVALIDATION })
      }
      console.log('       link removed')
    }
  }
  if (!apply) console.log('dry run: nothing written; pass --apply to write')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
