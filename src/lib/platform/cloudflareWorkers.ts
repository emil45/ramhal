import { getCloudflareContext } from '@opennextjs/cloudflare'

import type { DatabaseRequest } from './requestScopedPool.ts'

declare global {
  interface CloudflareEnv {
    /**
     * Cloudflare's own pool of open connections to the database (wrangler.jsonc). Its query cache must stay
     * off, or a page rendered just after a save shows what was there before. Without it, connections go
     * straight to DATABASE_URI.
     */
    HYPERDRIVE?: { connectionString: string }
  }
}

/** True inside Cloudflare's Workers runtime; false under Node, including `next build`. */
export function runsOnCloudflareWorkers(): boolean {
  return typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'
}

/** The request being answered, as the database pool needs it. */
export function currentDatabaseRequest(): DatabaseRequest {
  const { ctx, env } = getCloudflareContext()
  return { identity: ctx, connectionString: env.HYPERDRIVE?.connectionString }
}
