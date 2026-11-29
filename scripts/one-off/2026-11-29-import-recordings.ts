// Run 2026-11-29. Step two of moving the old site's recorded lessons: reads the
// folder the conversion script filled (2026-11-29-convert-legacy-recordings.ts),
// creates one recorded series per old folder and uploads each lesson to the media
// bucket through Payload. Dry run by default; `--apply` writes. Safe to rerun: a
// lesson whose old path is already imported is skipped, and an existing series
// (matched by its slug) is reused rather than duplicated.
//
// The upload needs the bucket's write key on the names the app reads (see CLAUDE.md,
// "A media one-off"), on top of the production database:
//
//   S3_BUCKET=ramhal-media S3_ENDPOINT=https://$CLOUDFLARE_ACCOUNT_ID.r2.cloudflarestorage.com \
//   S3_REGION=auto S3_ACCESS_KEY_ID=$R2_MEDIA_WRITE_ACCESS_KEY_ID \
//   S3_SECRET_ACCESS_KEY=$R2_MEDIA_WRITE_SECRET_ACCESS_KEY S3_PUBLIC_URL=<the bucket's public URL> \
//   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-<n> DATABASE_URI="<production>" APP_ENV=development \
//     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 \
//       scripts/one-off/2026-11-29-import-recordings.ts [--input ~/ramhal-recordings] [--apply]
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'

import { getPayload } from 'payload'

import config from '../../src/payload.config.ts'
import { SKIP_STOREFRONT_REVALIDATION } from '../../src/collections/hooks/revalidateStorefront.ts'
import { compareLegacyPaths, lessonForFile, seriesForFile } from '../../src/lib/courses/legacyArchive.ts'
import { RECORDING_TOPICS } from '../../src/lib/courses/recordingOptions.ts'
import { parseDatabaseIdentity } from '../../src/lib/platform/diagnostics.ts'

import type { LegacySeriesPlan, RecordingManifestEntry } from '../../src/lib/courses/legacyArchive.ts'

try {
  process.loadEnvFile('.env')
} catch {
  // CI or an operator can provide the variables through the process environment.
}

const LANGUAGE_ORDER = ['he', 'fr']
const SECONDS_PER_HOUR = 3600

function argumentValue(name: string): string | undefined {
  const index = process.argv.indexOf(name)
  return index === -1 ? undefined : process.argv[index + 1]
}

function expandHome(folder: string): string {
  return folder.startsWith('~/') ? path.join(homedir(), folder.slice(2)) : folder
}

/** Hebrew before French, then the page's topic order, then the old folders' own order. */
function compareSeries(first: LegacySeriesPlan, second: LegacySeriesPlan): number {
  const topicIndex = (series: LegacySeriesPlan) => RECORDING_TOPICS.findIndex((topic) => topic.value === series.topic)
  return (
    LANGUAGE_ORDER.indexOf(first.language) - LANGUAGE_ORDER.indexOf(second.language) ||
    topicIndex(first) - topicIndex(second) ||
    compareLegacyPaths(first.folder, second.folder)
  )
}

async function main() {
  const apply = process.argv.includes('--apply')
  const input = expandHome(argumentValue('--input') ?? '~/ramhal-recordings')
  const databaseUri = process.env.DATABASE_URI
  if (!databaseUri) throw new Error('DATABASE_URI is not set')
  console.log(`Target database fingerprint ${parseDatabaseIdentity(databaseUri).fingerprint}`)

  const manifest = (await readFile(path.join(input, 'manifest.jsonl'), 'utf8'))
    .split('\n')
    .filter(Boolean)
    .map((line): RecordingManifestEntry => JSON.parse(line))
    .sort((first, second) => compareLegacyPaths(first.legacyPath, second.legacyPath))

  const seriesByFolder = new Map<string, { plan: LegacySeriesPlan; entries: RecordingManifestEntry[] }>()
  const outsideLayout: string[] = []
  for (const entry of manifest) {
    const plan = seriesForFile(entry.legacyPath)
    if (!plan) {
      outsideLayout.push(entry.legacyPath)
      continue
    }
    const group = seriesByFolder.get(plan.folder) ?? { plan, entries: [] }
    group.entries.push(entry)
    seriesByFolder.set(plan.folder, group)
  }
  const groups = [...seriesByFolder.values()].sort((first, second) => compareSeries(first.plan, second.plan))

  for (const { plan, entries } of groups) {
    const hours = entries.reduce((sum, entry) => sum + entry.durationSeconds, 0) / SECONDS_PER_HOUR
    const flag = plan.topicGuessed ? '  [topic guessed — check]' : ''
    console.log(`${plan.language} · ${plan.topic} · ${plan.title} — ${entries.length} lessons, ${hours.toFixed(1)} h${flag}`)
  }
  if (outsideLayout.length > 0) console.log(`\nNot imported (outside the language/topic layout):\n  ${outsideLayout.join('\n  ')}`)
  console.log(`\n${groups.length} series, ${manifest.length - outsideLayout.length} lessons.`)
  if (!apply) {
    console.log('\nDry run — pass --apply to write.')
    return
  }

  const payload = await getPayload({ config })
  for (const { plan, entries } of groups) {
    const { docs: existing } = await payload.find({
      collection: 'recording-series',
      where: { slug: { equals: plan.slug } },
      depth: 0,
      limit: 1,
      joins: { recordings: false },
    })
    const series =
      existing[0] ??
      (await payload.create({
        collection: 'recording-series',
        data: { title: plan.title, slug: plan.slug, language: plan.language, topic: plan.topic },
        context: SKIP_STOREFRONT_REVALIDATION,
      }))

    for (const entry of entries) {
      const { totalDocs } = await payload.count({ collection: 'recordings', where: { legacyPath: { equals: entry.legacyPath } } })
      if (totalDocs > 0) continue
      const lesson = lessonForFile(entry.legacyPath, plan)
      await payload.create({
        collection: 'recordings',
        data: {
          title: lesson.title,
          series: series.id,
          durationSeconds: entry.durationSeconds,
          legacyPath: entry.legacyPath,
        },
        filePath: path.join(input, entry.file),
        context: SKIP_STOREFRONT_REVALIDATION,
      })
      console.log(`  + ${plan.title} / ${lesson.title}`)
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
