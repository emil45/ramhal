#!/usr/bin/env node
// Deletes the stored pages of old versions of the site from Cloudflare R2, keeping the live version's and those
// of the one before it. Every publish stores a full copy of the pages, some 80 to 100 MB, and nothing else ever
// removes one. `npm run deploy` runs this after a successful upload; by hand:
//   node scripts/delete-old-page-copies.mjs <live build id>            lists what it would delete
//   node scripts/delete-old-page-copies.mjs <live build id> --apply    deletes it, for good
import { createHash } from 'node:crypto'

import { DeleteObjectsCommand, paginateListObjectsV2, S3Client } from '@aws-sdk/client-s3'

import { groupByBuild, selectOldCopies } from '../src/lib/platform/storedPageCopies.ts'

const BUCKET = 'ramhal-next-cache'
const CLOUDFLARE_API = 'https://api.cloudflare.com/client/v4'
/** The most that one request may delete. */
const DELETE_BATCH = 1000

process.loadEnvFile('.env')

function requireEnv(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set. See .env.example.`)
  return value
}

const accountId = requireEnv('CLOUDFLARE_ACCOUNT_ID')
const token = requireEnv('CLOUDFLARE_API_TOKEN')

/** R2 takes a Cloudflare token as an S3 key: its id, and the hash of its value. Only the token's own kind, account or user, knows it. */
async function readTokenId() {
  for (const owner of [`accounts/${accountId}`, 'user']) {
    const response = await fetch(`${CLOUDFLARE_API}/${owner}/tokens/verify`, { headers: { Authorization: `Bearer ${token}` } })
    if (response.ok) return (await response.json()).result.id
  }
  throw new Error('Cloudflare refused CLOUDFLARE_API_TOKEN. Check it with `npm run ops:check`.')
}

const [liveBuildId, ...options] = process.argv.slice(2)
if (!liveBuildId) throw new Error('Name the live build: node scripts/delete-old-page-copies.mjs <live build id> [--apply]')

const client = new S3Client({
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  region: 'auto',
  credentials: { accessKeyId: await readTokenId(), secretAccessKey: createHash('sha256').update(token).digest('hex') },
})

const objects = []
for await (const page of paginateListObjectsV2({ client }, { Bucket: BUCKET })) {
  for (const { Key, LastModified } of page.Contents ?? []) objects.push({ key: Key, storedAt: LastModified })
}

const copies = groupByBuild(objects)
const oldCopies = selectOldCopies(copies, liveBuildId)
for (const { buildId, keys, publishedAt } of copies) {
  const verdict = oldCopies.some((copy) => copy.buildId === buildId) ? 'delete' : 'keep'
  console.log(`${verdict.padEnd(6)} ${buildId} ${publishedAt.toISOString()} ${keys.length} pages`)
}

if (options.includes('--apply')) {
  const keys = oldCopies.flatMap((copy) => copy.keys)
  for (let start = 0; start < keys.length; start += DELETE_BATCH) {
    const batch = keys.slice(start, start + DELETE_BATCH).map((Key) => ({ Key }))
    const { Errors: errors = [] } = await client.send(new DeleteObjectsCommand({ Bucket: BUCKET, Delete: { Objects: batch, Quiet: true } }))
    if (errors.length > 0) throw new Error(`Cloudflare did not delete ${errors.length} stored pages: ${errors[0].Message}`)
  }
  console.log(`Deleted ${keys.length} stored pages of ${oldCopies.length} old versions.`)
}
