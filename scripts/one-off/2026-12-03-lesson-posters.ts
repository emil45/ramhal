// Run 2026-12-03. Adds the two new weekly lessons at Beit Ramhal to the homepage
// news, each with its landscape poster for computers and its portrait poster for
// phones, in Hebrew, English and French. Never rerun.
//
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-61 DATABASE_URI="<production>" APP_ENV=development \
//     S3_…="<R2 write credentials>" \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-12-03-lesson-posters.ts <posters folder> [--apply]
//
// The folder holds the four posters under the names in LESSONS below. Without
// --apply it prints what it would add and stops.
//
// The first --apply stored the first landscape poster, then its portrait one
// never reached R2: every call shared the one SKIP_STOREFRONT_REVALIDATION
// object as its context, and the storage plugin keeps the file it uploads in the
// context, so the second upload saw the first upload's file. Each call now gets
// a context of its own, and a poster already stored is reused, or replaced when
// its file is missing.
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

type Lesson = {
  landscapeFile: string
  portraitFile: string
  // The later one leads the homepage's posters.
  startsAt: string
  title: Translated
  body: Translated
}

const ADDRESS: Translated = {
  he: 'בבית רמח״ל, רחוב הרב רפאל קצנלבוגן 73, ירושלים',
  en: 'at Beit Ramhal, 73 Rav Raphael Katzenelbogen St, Jerusalem',
  fr: 'au Beit Ramhal, 73 rue Rav Raphaël Katzenelbogen, Jérusalem',
}
const TEACHER: Translated = {
  he: 'מפי הרה״ג הרב מרדכי שריקי שליט״א, ראש המכון',
  en: 'Given by Rav Mordekhai Chriqui, head of the Institute',
  fr: 'Par le Rav Mordekhaï Chriqui, directeur de l’Institut',
}
const PHONE = '0546-850-857'

const LESSONS: Lesson[] = [
  {
    landscapeFile: 'maamar-hageulah-kol-hator-landscape.jpg',
    portraitFile: 'maamar-hageulah-kol-hator-portrait.jpg',
    startsAt: '2026-12-03T10:00:00.000Z',
    title: {
      he: 'שיעור חדש: מאמר הגאולה לרמח״ל וקול התור',
      en: 'New lesson: the Ramhal’s Maamar HaGeulah and Kol HaTor',
      fr: 'Nouveau cours : Maamar HaGuéoula du Ramhal et Kol HaTor',
    },
    body: {
      he: `${TEACHER.he}. בכל יום חמישי בשעה 20:00, ${ADDRESS.he}. לפרטים: ${PHONE}.`,
      en: `${TEACHER.en}. Every Thursday at 8 pm, ${ADDRESS.en}. Details: ${PHONE}.`,
      fr: `${TEACHER.fr}. Chaque jeudi à 20 h, ${ADDRESS.fr}. Renseignements : ${PHONE}.`,
    },
  },
  {
    landscapeFile: 'kitzur-hakavanot-landscape.jpg',
    portraitFile: 'kitzur-hakavanot-portrait.jpg',
    startsAt: '2026-12-03T09:00:00.000Z',
    title: {
      he: 'שיעור חדש: קיצור הכוונות לרמח״ל',
      en: 'New lesson: the Ramhal’s Kitzur HaKavanot',
      fr: 'Nouveau cours : Kitsour HaKavanot du Ramhal',
    },
    body: {
      he: `${TEACHER.he}. מראש חודש כסלו, בכל יום שלישי בשעה 20:00, ${ADDRESS.he}. הרשמה מראש חובה: ${PHONE}.`,
      en: `${TEACHER.en}. From Rosh Chodesh Kislev, every Tuesday at 8 pm, ${ADDRESS.en}. Registration required: ${PHONE}.`,
      fr: `${TEACHER.fr}. À partir de Roch Hodech Kislev, chaque mardi à 20 h, ${ADDRESS.fr}. Inscription obligatoire : ${PHONE}.`,
    },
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

async function uploadPoster(payload: Payload, filePath: string, alt: string): Promise<number> {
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

async function addLesson(payload: Payload, folder: string, lesson: Lesson): Promise<void> {
  const landscapeId = await uploadPoster(payload, path.join(folder, lesson.landscapeFile), lesson.title.he)
  const portraitId = await uploadPoster(payload, path.join(folder, lesson.portraitFile), lesson.title.he)
  const created = await payload.create({
    collection: 'announcements',
    locale: 'he',
    data: {
      title: lesson.title.he,
      body: richText(lesson.body.he, 'rtl'),
      image: landscapeId,
      mobileImage: portraitId,
      startsAt: lesson.startsAt,
    },
    context: ownContext(),
  })
  for (const locale of LOCALES.filter((code) => code !== 'he')) {
    await payload.update({
      collection: 'announcements',
      id: created.id,
      locale,
      data: { title: lesson.title[locale], body: richText(lesson.body[locale], 'ltr') },
      context: ownContext(),
    })
  }
  console.log(`done   announcement ${created.id} "${lesson.title.he}"`)
}

async function main() {
  const [folder, applyFlag] = process.argv.slice(2)
  if (!folder) throw new Error('usage: 2026-12-03-lesson-posters.ts <posters folder> [--apply]')
  const apply = applyFlag === '--apply'
  for (const lesson of LESSONS) {
    await readFile(path.join(folder, lesson.landscapeFile))
    await readFile(path.join(folder, lesson.portraitFile))
  }

  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const payload = await getPayload({ config })
  const existing = await payload.find({ collection: 'announcements', locale: 'he', pagination: false, depth: 0 })
  const existingTitles = new Set(existing.docs.map((announcement) => announcement.title))
  const alreadyAdded = LESSONS.filter((lesson) => existingTitles.has(lesson.title.he))
  if (alreadyAdded.length > 0) {
    throw new Error(`already in the news: ${alreadyAdded.map((lesson) => lesson.title.he).join(', ')}`)
  }
  for (const lesson of LESSONS) console.log(`would add "${lesson.title.he}", dated ${lesson.startsAt}`)
  if (!apply) {
    console.log('dry run: nothing written; pass --apply to write')
    return
  }

  for (const lesson of LESSONS) await addLesson(payload, folder, lesson)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
