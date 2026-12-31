#!/usr/bin/env node
// Publishes the current commit to Cloudflare: `npm run deploy`. Applies pending migrations to the
// production database, builds, and uploads the Worker.
//
// It builds a fresh copy of the commit rather than this folder, because Next.js bakes the .env it finds
// into the build, and this folder's .env points at the local database.
//
// The build needs production's database and storage because it renders the content pages. Everything the
// running site keeps secret is already stored on the Worker (`wrangler secret put`), so nothing secret is
// uploaded from here.
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { constants, cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import path from 'node:path'

import typescript from 'typescript'

const REPOSITORY = path.resolve(import.meta.dirname, '..')
process.chdir(REPOSITORY)
process.loadEnvFile('.env')

// A login of its own, so publishing never depends on which Cloudflare account wrangler last signed in to.
const WRANGLER_LOGIN_DIRECTORY = path.join(homedir(), '.config/ramhal-cloudflare')

// Cloudflare refuses a Worker that takes over a second to start, and times each upload afresh. This site
// takes between 0.6 and 1, so the same upload can be refused once and accepted the next time.
const UPLOAD_ATTEMPTS = 4

function requireEnv(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set. See .env.example.`)
  return value
}

function run(command, args, { cwd = REPOSITORY, env = process.env } = {}) {
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${command} ${args[0]} failed with exit code ${result.status}.`)
}

function read(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${command} ${args[0]} failed:\n${result.stderr}`)
  return result.stdout.trim()
}

const productionConnectionString = (...options) =>
  read('neon', ['connection-string', 'production', '--project-id', requireEnv('NEON_PROJECT_ID'), ...options])

if (read('git', ['status', '--porcelain', '--untracked-files=no']) !== '') {
  throw new Error('There are uncommitted changes. Only a commit is published, so commit or stash them first.')
}

const { config: workerConfiguration, error } = typescript.parseConfigFileTextToJson(
  'wrangler.jsonc',
  readFileSync('wrangler.jsonc', 'utf8'),
)
if (error) throw new Error(`wrangler.jsonc cannot be read: ${error.messageText}`)

const systemEnvironment = { PATH: process.env.PATH, HOME: homedir(), TMPDIR: tmpdir() }

const buildEnvironment = {
  ...systemEnvironment,
  ...workerConfiguration.vars,
  // No page is rendered with a payment in it, so the build does without the payment credentials.
  PAYMENT_PROVIDER: 'none',
  DATABASE_URI: productionConnectionString('--pooled'),
  // Signs nothing that outlives the build; the Worker has the real one.
  PAYLOAD_SECRET: randomBytes(48).toString('base64url'),
  S3_BUCKET: 'ramhal-media',
  S3_REGION: 'auto',
  S3_ENDPOINT: `https://${workerConfiguration.account_id}.r2.cloudflarestorage.com`,
  S3_PUBLIC_URL: requireEnv('S3_PUBLIC_URL'),
  S3_ACCESS_KEY_ID: requireEnv('R2_MEDIA_WRITE_ACCESS_KEY_ID'),
  S3_SECRET_ACCESS_KEY: requireEnv('R2_MEDIA_WRITE_SECRET_ACCESS_KEY'),
}
for (const name of [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'ADMIN_ALLOWED_EMAILS',
  'BACKUP_S3_BUCKET',
  'BACKUP_S3_ENDPOINT',
  'BACKUP_S3_REGION',
  'BACKUP_S3_ACCESS_KEY_ID',
  'BACKUP_S3_SECRET_ACCESS_KEY',
]) {
  buildEnvironment[name] = requireEnv(name)
}

const workDirectory = mkdtempSync(path.join(tmpdir(), 'ramhal-deploy-'))
process.on('exit', () => rmSync(workDirectory, { recursive: true, force: true }))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1))

const checkout = path.join(workDirectory, 'ramhal')
run('git', ['clone', '--quiet', REPOSITORY, checkout])
// Copied, not linked: Next.js refuses a node_modules that points outside the project.
cpSync('node_modules', path.join(checkout, 'node_modules'), {
  recursive: true,
  verbatimSymlinks: true,
  mode: constants.COPYFILE_FICLONE,
})

console.log(`Publishing ${read('git', ['log', '-1', '--format=%h %s'])} to ${workerConfiguration.vars.SERVER_URL}`)

run('node', ['scripts/migrate.mjs'], {
  cwd: checkout,
  env: { ...systemEnvironment, DATABASE_URI: productionConnectionString() },
})
run('npx', ['opennextjs-cloudflare', 'build'], { cwd: checkout, env: buildEnvironment })
const uploadEnvironment = {
  ...systemEnvironment,
  XDG_CONFIG_HOME: WRANGLER_LOGIN_DIRECTORY,
  CLOUDFLARE_ACCOUNT_ID: workerConfiguration.account_id,
  // Before the upload, wrangler starts a local Worker to fill the page cache, and it refuses to start one with a
  // Hyperdrive binding unless it has a local database to use instead. Nothing there connects to it.
  CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: 'postgresql://unused:unused@localhost:5432/unused',
}
for (let attempt = 1; ; attempt++) {
  try {
    run('npx', ['opennextjs-cloudflare', 'deploy'], { cwd: checkout, env: uploadEnvironment })
    break
  } catch (error) {
    if (attempt === UPLOAD_ATTEMPTS) throw error
    console.log(`Upload ${attempt} of ${UPLOAD_ATTEMPTS} was refused; trying again.`)
  }
}

console.log('The site is published. Deleting the stored pages of old versions.')
const liveBuildId = readFileSync(path.join(checkout, '.next/BUILD_ID'), 'utf8').trim()
// The published commit's own script: this folder may have been switched to another branch while the site was built.
run('node', [path.join(checkout, 'scripts/delete-old-page-copies.mjs'), liveBuildId, '--apply'])
