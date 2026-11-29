// Run 2026-11-29. Step one of moving the old site's recorded lessons to the new
// site: walks the old MP3 archive, downloads each file, re-encodes it for speech
// (48 kbps mono) unless it is already that small, and keeps the result in a local
// folder with a manifest. Touches no database and no bucket; the import script
// (2026-11-29-import-recordings.ts) uploads from that folder. Safe to stop and
// rerun: a file already in the manifest is skipped. Needs ffmpeg and ffprobe.
//
// The originals stay on the old server, so each download is deleted once converted.
//
//   npx vite-node -c vitest.config.ts scripts/one-off/2026-11-29-convert-legacy-recordings.ts \
//     [--output ~/ramhal-recordings] [--limit 5]
import { execFile } from 'node:child_process'
import { appendFile, mkdir, readFile, rename, rm, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import * as cheerio from 'cheerio'

import { LEGACY_ARCHIVE_ROOT, needsReencoding, SPEECH_BITRATE_KBPS } from '../../src/lib/courses/legacyArchive.ts'
import type { RecordingManifestEntry } from '../../src/lib/courses/legacyArchive.ts'

const run = promisify(execFile)

const ARCHIVE_HOST = 'https://server5.mp100.info'
const LISTING_URL = `${ARCHIVE_HOST}/ramchal/audio.php`
const ARCHIVE_LANGUAGE_FOLDERS = ['עברית/', 'FRANCAIS/']
// MPEG-2 Layer III at 24 kHz: the sample rate that suits 48 kbps mono, and one every browser plays.
const SPEECH_SAMPLE_RATE = '24000'
const BITS_PER_KILOBIT = 1000

function argumentValue(name: string): string | undefined {
  const index = process.argv.indexOf(name)
  return index === -1 ? undefined : process.argv[index + 1]
}

function expandHome(folder: string): string {
  return folder.startsWith('~/') ? path.join(homedir(), folder.slice(2)) : folder
}

async function fetchListing(folder: string): Promise<{ folders: string[]; files: string[] }> {
  const response = await fetch(`${LISTING_URL}?dir=${encodeURIComponent(LEGACY_ARCHIVE_ROOT + folder)}`)
  if (!response.ok) throw new Error(`listing ${folder}: HTTP ${response.status}`)
  const page = cheerio.load(await response.text())
  const folders: string[] = []
  const files: string[] = []
  page('a').each((_index, element) => {
    const href = page(element).attr('href') ?? ''
    // The old server writes links in single quotes, so a name with an
    // apostrophe cuts its href short. The link text always carries the full name.
    const name = page(element).text().replace(/^\s+|\s+$/g, '')
    if (!name) return
    if (href.startsWith('?dir=')) folders.push(`${folder}${name}/`)
    else if (href.startsWith('mp3.php')) files.push(`${folder}${name}`)
  })
  return { folders, files }
}

async function listArchive(): Promise<string[]> {
  const pending = [...ARCHIVE_LANGUAGE_FOLDERS]
  const files: string[] = []
  for (let folder = pending.shift(); folder !== undefined; folder = pending.shift()) {
    const listing = await fetchListing(folder)
    pending.push(...listing.folders)
    files.push(...listing.files)
  }
  return files
}

async function probe(file: string): Promise<{ bitrateKbps: number; channels: number; durationSeconds: number }> {
  const { stdout } = await run('ffprobe', [
    '-v', 'error', '-select_streams', 'a:0',
    '-show_entries', 'stream=bit_rate,channels:format=duration,bit_rate',
    '-of', 'json', file,
  ])
  const parsed: { streams?: { bit_rate?: string; channels?: number }[]; format?: { duration?: string; bit_rate?: string } } =
    JSON.parse(stdout)
  const stream = parsed.streams?.[0]
  const bitRate = Number(stream?.bit_rate ?? parsed.format?.bit_rate)
  return {
    bitrateKbps: Math.round(bitRate / BITS_PER_KILOBIT),
    channels: stream?.channels ?? 1,
    durationSeconds: Math.round(Number(parsed.format?.duration)),
  }
}

async function download(legacyPath: string, destination: string): Promise<void> {
  const url = `${ARCHIVE_HOST}/${(LEGACY_ARCHIVE_ROOT + legacyPath).split('/').map(encodeURIComponent).join('/')}`
  // curl, not fetch: some originals run to hundreds of megabytes, and curl
  // streams to disk and retries a dropped connection.
  await run('curl', ['--fail', '--silent', '--show-error', '--retry', '3', '--output', destination, url])
}

async function readManifest(manifestPath: string): Promise<Set<string>> {
  const text = await readFile(manifestPath, 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return ''
    throw error
  })
  const done = text
    .split('\n')
    .filter(Boolean)
    .map((line): RecordingManifestEntry => JSON.parse(line))
  return new Set(done.map((entry) => entry.legacyPath))
}

async function main() {
  const output = expandHome(argumentValue('--output') ?? '~/ramhal-recordings')
  const limit = Number(argumentValue('--limit') ?? Number.POSITIVE_INFINITY)
  const manifestPath = path.join(output, 'manifest.jsonl')
  await mkdir(output, { recursive: true })

  const files = await listArchive()
  const done = await readManifest(manifestPath)
  const todo = files.filter((file) => !done.has(file)).slice(0, limit)
  console.log(`${files.length} files in the archive, ${done.size} already converted, ${todo.length} to do now.`)

  for (const [index, legacyPath] of todo.entries()) {
    const file = path.join('converted', legacyPath.replace(/\.mp3$/i, '.mp3'))
    const target = path.join(output, file)
    const source = `${target}.original`
    await mkdir(path.dirname(target), { recursive: true })
    await download(legacyPath, source)
    const original = await probe(source)
    const reencoded = needsReencoding(original)
    if (reencoded) {
      await run('ffmpeg', [
        '-v', 'error', '-y', '-i', source, '-vn', '-map_metadata', '-1',
        '-c:a', 'libmp3lame', '-b:a', `${SPEECH_BITRATE_KBPS}k`, '-ac', '1', '-ar', SPEECH_SAMPLE_RATE, target,
      ])
      await rm(source)
    } else {
      await rename(source, target)
    }
    const converted = await probe(target)
    const entry: RecordingManifestEntry = {
      legacyPath,
      file,
      durationSeconds: converted.durationSeconds,
      sourceBitrateKbps: original.bitrateKbps,
      sourceChannels: original.channels,
      reencoded,
    }
    await appendFile(manifestPath, `${JSON.stringify(entry)}\n`)
    const { size } = await stat(target)
    console.log(`[${index + 1}/${todo.length}] ${legacyPath} (${original.bitrateKbps} kbps → ${(size / 1e6).toFixed(1)} MB)`)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
