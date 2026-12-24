// Written 2026-12-24, not yet run against production. Gives the three homepage news items their text-free artwork
// and moves the hour, day, place and telephone number out of the body text and
// into fields of their own, in Hebrew, English and French. The posters stay on the
// items; the homepage shows artwork in their place. Never rerun.
//
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-62 DATABASE_URI="<production>" APP_ENV=development \
//     S3_…="<R2 write credentials>" \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-12-24-news-artwork.ts <artwork folder> [--apply]
//
// The migration news_artwork_and_details must have run first. Without --apply it
// prints what it would change and stops.
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { getPayload } from 'payload'

import config from '../../src/payload.config.ts'
import { SKIP_STOREFRONT_REVALIDATION } from '../../src/collections/hooks/revalidateStorefront.ts'
import { parseDatabaseIdentity } from '../../src/lib/platform/diagnostics.ts'

import type { Payload } from 'payload'
import type { Announcement } from '../../src/payload-types.ts'

try {
  process.loadEnvFile('.env')
} catch {
  // An operator can provide the variables through the process environment.
}

type Translated = { he: string; en: string; fr: string }

type NewsUpdate = {
  // The item's Hebrew title, which is how it is found.
  title: string
  artworkFile: string
  artworkAlt: string
  phone: string
  time?: string
  days?: Translated
  location?: Translated
  body?: Translated
}

const BEIT_RAMHAL: Translated = {
  he: 'בית רמח״ל, רחוב הרב רפאל קצנלבוגן 73, ירושלים',
  en: 'Beit Ramhal, 73 Rav Raphael Katzenelbogen St, Jerusalem',
  fr: 'Beit Ramhal, 73 rue Rav Raphaël Katzenelbogen, Jérusalem',
}
const TEACHER: Translated = {
  he: 'מפי הרה״ג הרב מרדכי שריקי שליט״א, ראש המכון.',
  en: 'Given by Rav Mordekhai Chriqui, head of the Institute.',
  fr: 'Par le Rav Mordekhaï Chriqui, directeur de l’Institut.',
}
const LESSONS_PHONE = '0546-850-857'
const INSTITUTE_PHONE = '02-65-35-101'

const UPDATES: NewsUpdate[] = [
  {
    title: 'שיעור חדש: מאמר הגאולה לרמח״ל וקול התור',
    artworkFile: 'news-maamar-hageulah.jpg',
    artworkAlt: 'הספר מאמר הגאולה לרמח״ל על שולחן עץ, מול חלון הפונה לירושלים',
    phone: LESSONS_PHONE,
    time: '20:00',
    days: { he: 'בכל יום חמישי', en: 'Every Thursday', fr: 'Chaque jeudi' },
    location: BEIT_RAMHAL,
    body: TEACHER,
  },
  {
    title: 'שיעור חדש: קיצור הכוונות לרמח״ל',
    artworkFile: 'news-kitzur-hakavanot.jpg',
    artworkAlt: 'הספר קיצור הכוונות לרמח״ל ונר שמן על שולחן עץ בשעת ערב',
    phone: LESSONS_PHONE,
    time: '20:00',
    days: { he: 'בכל יום שלישי', en: 'Every Tuesday', fr: 'Chaque mardi' },
    location: BEIT_RAMHAL,
    body: {
      he: `${TEACHER.he} החל מראש חודש כסלו. הרשמה מראש חובה.`,
      en: `${TEACHER.en} From Rosh Chodesh Kislev. Registration required.`,
      fr: `${TEACHER.fr} À partir de Roch Hodech Kislev. Inscription obligatoire.`,
    },
  },
  {
    title: 'מהדורה חדשה למחזור ״המלך והמשפט״',
    artworkFile: 'news-machzor.jpg',
    artworkAlt: 'סט מחזורי הרמח״ל על שולחן עץ, עם שופר וטלית',
    phone: INSTITUTE_PHONE,
  },
]

const LOCALES = ['he', 'en', 'fr'] as const

function richText(value: string, direction: 'rtl' | 'ltr'): NonNullable<Announcement['body']> {
  return {
    root: {
      type: 'root',
      version: 1,
      direction,
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction,
          format: '',
          indent: 0,
          textFormat: 0,
          textStyle: '',
          children: [{ type: 'text', version: 1, text: value, format: 0, style: '', mode: 'normal', detail: 0 }],
        },
      ],
    },
  }
}

function ownContext() {
  return { ...SKIP_STOREFRONT_REVALIDATION }
}

async function isStored(url: string | null | undefined): Promise<boolean> {
  if (!url || !URL.canParse(url)) return true
  const response = await fetch(url, { method: 'HEAD' })
  return response.ok
}

async function uploadArtwork(payload: Payload, filePath: string, alt: string): Promise<number> {
  const filename = path.basename(filePath)
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, depth: 0 })
  for (const media of existing.docs) {
    if (await isStored(media.url)) {
      console.log(`reused ${media.filename} (media ${media.id})`)
      return media.id
    }
    await payload.delete({ collection: 'media', id: media.id, context: ownContext() })
    console.log(`removed media ${media.id}, ${media.filename} had no file in storage`)
  }

  const data = await readFile(filePath)
  const media = await payload.create({
    collection: 'media',
    locale: 'he',
    data: { alt },
    file: { data, mimetype: 'image/jpeg', name: filename, size: data.length },
    context: ownContext(),
  })
  if (!(await isStored(media.url))) throw new Error(`${media.url}: the file did not reach storage`)
  console.log(`stored ${media.filename} (media ${media.id})`)
  return media.id
}

async function updateItem(payload: Payload, folder: string, id: number, update: NewsUpdate): Promise<void> {
  const artwork = await uploadArtwork(payload, path.join(folder, update.artworkFile), update.artworkAlt)
  for (const locale of LOCALES) {
    await payload.update({
      collection: 'announcements',
      id,
      locale,
      data: {
        artwork,
        phone: update.phone,
        ...(update.time ? { time: update.time } : {}),
        ...(update.days ? { days: update.days[locale] } : {}),
        ...(update.location ? { location: update.location[locale] } : {}),
        ...(update.body ? { body: richText(update.body[locale], locale === 'he' ? 'rtl' : 'ltr') } : {}),
      },
      context: ownContext(),
    })
  }
  console.log(`done   announcement ${id} "${update.title}"`)
}

async function main() {
  const [folder, applyFlag] = process.argv.slice(2)
  if (!folder) throw new Error('usage: 2026-12-24-news-artwork.ts <artwork folder> [--apply]')
  for (const update of UPDATES) await readFile(path.join(folder, update.artworkFile))

  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const payload = await getPayload({ config })
  const existing = await payload.find({ collection: 'announcements', locale: 'he', pagination: false, depth: 0 })
  const matched = UPDATES.map((update) => {
    const item = existing.docs.find((announcement) => announcement.title === update.title)
    if (!item) throw new Error(`no announcement titled "${update.title}"`)
    if (item.artwork) throw new Error(`"${update.title}" already has artwork`)
    return { id: item.id, update }
  })
  for (const { id, update } of matched) console.log(`would update announcement ${id} "${update.title}" with ${update.artworkFile}`)
  if (applyFlag !== '--apply') {
    console.log('dry run: nothing written; pass --apply to write')
    return
  }

  for (const { id, update } of matched) await updateItem(payload, folder, id, update)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
