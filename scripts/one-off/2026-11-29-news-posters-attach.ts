// Run 2026-11-29. Finishes 2026-11-29-news-posters.ts, which stored both posters
// (media 139 landscape, 140 phone) but stopped before attaching them because the
// phone file had not reached R2; that file was then uploaded by hand. Points
// announcement 3 at the two posters. Never rerun.
//
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-60 DATABASE_URI="<production>" APP_ENV=development \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-11-29-news-posters-attach.ts [--apply]
//
// Without --apply it prints what it would change and stops.
import { getPayload } from 'payload'

import config from '../../src/payload.config.ts'
import { SKIP_STOREFRONT_REVALIDATION } from '../../src/collections/hooks/revalidateStorefront.ts'
import { parseDatabaseIdentity } from '../../src/lib/platform/diagnostics.ts'

const ANNOUNCEMENT_ID = 3
const LANDSCAPE_MEDIA_ID = 139
const PHONE_MEDIA_ID = 140
const EXPECTED_CURRENT_IMAGE = 'machzor-hamelech-hamishpat-2026-09-7.webp'

async function main() {
  const apply = process.argv[2] === '--apply'
  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const payload = await getPayload({ config })
  const announcement = await payload.findByID({ collection: 'announcements', id: ANNOUNCEMENT_ID, locale: 'he', depth: 1 })
  const [landscape, phone] = await Promise.all([
    payload.findByID({ collection: 'media', id: LANDSCAPE_MEDIA_ID }),
    payload.findByID({ collection: 'media', id: PHONE_MEDIA_ID }),
  ])
  const currentImage = typeof announcement.image === 'object' ? announcement.image?.filename : announcement.image
  console.log(`announcement ${announcement.id} "${announcement.title}", image ${currentImage}, phone image ${announcement.mobileImage ?? 'none'}`)
  console.log(`new image ${landscape.id} ${landscape.filename}, new phone image ${phone.id} ${phone.filename}`)
  if (currentImage !== EXPECTED_CURRENT_IMAGE || announcement.mobileImage) {
    throw new Error('announcement 3 is not in the state this script expects')
  }
  for (const media of [landscape, phone]) {
    if (!media.url) throw new Error(`media ${media.id} has no URL`)
    const response = await fetch(media.url, { method: 'HEAD' })
    if (!response.ok) throw new Error(`${media.url}: ${response.status}`)
  }
  if (!apply) {
    console.log('dry run: nothing written; pass --apply to write')
    return
  }

  await payload.update({
    collection: 'announcements',
    id: ANNOUNCEMENT_ID,
    data: { image: LANDSCAPE_MEDIA_ID, mobileImage: PHONE_MEDIA_ID },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
  console.log(`done   announcement ${ANNOUNCEMENT_ID} now has its landscape and phone posters`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
