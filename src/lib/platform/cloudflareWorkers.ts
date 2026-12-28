/** True inside Cloudflare's Workers runtime; false under Node, including `next build`. */
export function runsOnCloudflareWorkers(): boolean {
  return typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'
}

/**
 * Pool settings for Cloudflare Workers, which refuse to let one request use a
 * connection, or a wait for one, that belongs to another. Every connection is
 * opened fresh and closed after a single use, and the pool never makes a caller
 * queue. Neon's own pooler, on the other side, keeps this cheap.
 */
export const ONE_CONNECTION_PER_USE = { max: Number.MAX_SAFE_INTEGER, maxUses: 1 }
