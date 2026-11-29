// Run 2026-11-29. Gives the homepage's lead news item (the כנס announcement) the
// posters Codex redrew from its vertical original: a landscape one as its main
// image and a 4:5 one as its phone image. Never rerun.
//
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-60 DATABASE_URI="<production>" APP_ENV=development \
//     S3_…="<R2 write credentials>" \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-11-29-news-posters.ts <landscape jpg> <phone jpg> [--apply]
//
// Without --apply it prints the item it would change and stops.
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { getPayload } from 'payload'

import config from '../../src/payload.config.ts'
import { SKIP_STOREFRONT_REVALIDATION } from '../../src/collections/hooks/revalidateStorefront.ts'
import { splitFeaturedNews } from '../../src/lib/content/featuredNews.ts'
import { buildNewsStream } from '../../src/lib/content/homeStream.ts'
import { parseDatabaseIdentity } from '../../src/lib/platform/diagnostics.ts'

import type { Payload } from 'payload'

try {
  process.loadEnvFile('.env')
} catch {
  // An operator can provide the variables through the process environment.
}

async function uploadPoster(payload: Payload, filePath: string, alt: string): Promise<number> {
  const data = await readFile(filePath)
  const media = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/jpeg', name: path.basename(filePath), size: data.length },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
  if (media.url && URL.canParse(media.url)) {
    const response = await fetch(media.url, { method: 'HEAD' })
    if (!response.ok) throw new Error(`${media.url}: ${response.status}, the file did not reach storage`)
  }
  console.log(`stored ${media.filename}`)
  return media.id
}

async function main() {
  const [landscapePath, phonePath, applyFlag] = process.argv.slice(2)
  const isJpeg = (filePath: string | undefined) => filePath !== undefined && path.extname(filePath).toLowerCase() === '.jpg'
  if (!isJpeg(landscapePath) || !isJpeg(phonePath)) {
    throw new Error('usage: 2026-11-29-news-posters.ts <landscape jpg> <phone jpg> [--apply]')
  }
  const apply = applyFlag === '--apply'

  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const payload = await getPayload({ config })
  const [announcements, events] = await Promise.all([
    payload.find({ collection: 'announcements', locale: 'he', pagination: false, sort: '-startsAt', depth: 1 }),
    payload.find({ collection: 'events', locale: 'he', pagination: false, sort: '-startsAt', depth: 1 }),
  ])
  const { featured } = splitFeaturedNews(buildNewsStream(announcements.docs, events.docs))
  if (!featured?.image) throw new Error('no news item with an image leads the homepage')
  if (featured.mobileImage) throw new Error(`${featured.kind} ${featured.id} already has a phone image`)
  console.log(`${featured.kind} ${featured.id} "${featured.title}", image ${featured.image.filename}`)
  if (!apply) {
    console.log('dry run: nothing written; pass --apply to write')
    return
  }

  const alt = featured.image.alt || featured.title
  const landscapeId = await uploadPoster(payload, landscapePath, alt)
  const phoneId = await uploadPoster(payload, phonePath, alt)
  await payload.update({
    collection: featured.kind === 'announcement' ? 'announcements' : 'events',
    id: Number(featured.id),
    data: { image: landscapeId, mobileImage: phoneId },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
  console.log(`done   ${featured.kind} ${featured.id} now has its landscape and phone posters`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
