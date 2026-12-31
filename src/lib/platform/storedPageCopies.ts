// The rule behind scripts/delete-old-page-copies.mjs: which of the stored pages belong to versions of the site
// that nobody needs any more. Kept apart from the script so that it is testable without a bucket.

/** The live version, and the one before it for a rollback. */
const COPIES_KEPT = 2

/** Where the Cloudflare adapter stores a version's pages: `incremental-cache/<build id>/…`. */
const STORED_PAGE_KEY = /^incremental-cache\/([^/]+)\//

export type StoredObject = { key: string; storedAt: Date }

export type PageCopy = { buildId: string; keys: string[]; publishedAt: Date }

/** Every version's pages, newest version first. Objects stored under any other name are left out. */
export function groupByBuild(objects: readonly StoredObject[]): PageCopy[] {
  const copies = new Map<string, PageCopy>()
  for (const { key, storedAt } of objects) {
    const buildId = STORED_PAGE_KEY.exec(key)?.[1]
    if (!buildId) continue
    const copy = copies.get(buildId) ?? { buildId, keys: [], publishedAt: storedAt }
    copy.keys.push(key)
    // A version keeps storing pages while it is live, so only its first page tells when it was published.
    if (storedAt < copy.publishedAt) copy.publishedAt = storedAt
    copies.set(buildId, copy)
  }
  return [...copies.values()].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
}

/** The versions to delete. Refuses when the live one is not there: then the list is of the wrong bucket, or incomplete. */
export function selectOldCopies(copies: readonly PageCopy[], liveBuildId: string): PageCopy[] {
  if (!copies.some(({ buildId }) => buildId === liveBuildId)) {
    throw new Error(`The live version ${liveBuildId} has no stored pages here, so nothing is deleted.`)
  }
  return copies.filter(({ buildId }) => buildId !== liveBuildId).slice(COPIES_KEPT - 1)
}
