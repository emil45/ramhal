#!/usr/bin/env node
// Splits the built site into a small entry and the server code it loads only when a request needs it.
// Wrangler runs this before every upload and `wrangler dev` (`build` in wrangler.jsonc).
//
// Cloudflare reads all of the entry's code before the Worker answers its first request, and Workers are
// started and stopped all day. Wrangler alone puts Next.js, Payload and the whole admin in one file, which
// takes half a second or more to read, even for a picture or a stored page that needs none of it.
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import typescript from 'typescript'

const REPOSITORY = path.resolve(import.meta.dirname, '..')
const BUILD = path.join(REPOSITORY, '.open-next')
const OUTPUT = path.join(BUILD, 'split')
const WORK = path.join(BUILD, 'split-work')

const SERVER_IMPORT = 'import("./server-functions/default/handler.mjs")'
// Wrangler copies every import whose address it can read into one file. It cannot read a variable's.
const LAZY_SERVER_IMPORT = 'import(globalThis.__ramhalServerModule ??= "./server.mjs")'

const { config, error } = typescript.parseConfigFileTextToJson('wrangler.jsonc', readFileSync(path.join(REPOSITORY, 'wrangler.jsonc'), 'utf8'))
if (error) throw new Error(`wrangler.jsonc cannot be read: ${error.messageText}`)

/** Bundles one entry the way wrangler would for an upload, without uploading it. */
function bundle(name, main) {
  const configurationFile = path.join(WORK, `${name}.json`)
  const outputDirectory = path.join(WORK, name)
  writeFileSync(
    configurationFile,
    JSON.stringify({
      name: config.name,
      main,
      compatibility_date: config.compatibility_date,
      compatibility_flags: config.compatibility_flags,
    }),
  )
  const result = spawnSync('npx', ['wrangler', 'deploy', '--dry-run', '--config', configurationFile, '--outdir', outputDirectory], {
    cwd: REPOSITORY,
    encoding: 'utf8',
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`Bundling the ${name} failed:\n${result.stdout}\n${result.stderr}`)
  return outputDirectory
}

rmSync(OUTPUT, { recursive: true, force: true })
rmSync(WORK, { recursive: true, force: true })
mkdirSync(OUTPUT, { recursive: true })
mkdirSync(WORK, { recursive: true })

const siteFile = path.join(BUILD, 'worker.js')
const site = readFileSync(siteFile, 'utf8')
if (site.includes(SERVER_IMPORT)) {
  writeFileSync(siteFile, site.replace(SERVER_IMPORT, LAZY_SERVER_IMPORT))
} else if (!site.includes(LAZY_SERVER_IMPORT)) {
  throw new Error(`.open-next/worker.js no longer contains ${SERVER_IMPORT}, so the server code cannot be split off.`)
}

const serverEntry = path.join(WORK, 'server.mjs')
// Wrangler takes a file for a Worker only if it has a default export.
writeFileSync(serverEntry, "export { handler } from '../server-functions/default/handler.mjs'\nexport default {}\n")

const serverDirectory = bundle('server', serverEntry)
renameSync(path.join(serverDirectory, 'server.js'), path.join(OUTPUT, 'server.mjs'))
for (const file of readdirSync(serverDirectory)) {
  if (/\.(wasm|bin)$/.test(file)) cpSync(path.join(serverDirectory, file), path.join(OUTPUT, file))
}
renameSync(path.join(bundle('entry', path.join(REPOSITORY, 'worker.mjs')), 'worker.js'), path.join(OUTPUT, 'worker.js'))
rmSync(WORK, { recursive: true, force: true })
