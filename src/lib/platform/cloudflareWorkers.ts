import { getCloudflareContext } from '@opennextjs/cloudflare'

import type { DatabaseRequest } from './requestScopedPool.ts'

type OutgoingEmail = { from: { email: string; name: string }; to: string; subject: string; text: string; html: string }

declare global {
  interface CloudflareEnv {
    /**
     * Cloudflare's own pool of open connections to the database (wrangler.jsonc). Its query cache must stay
     * off, or a page rendered just after a save shows what was there before. Without it, connections go
     * straight to DATABASE_URI.
     */
    HYPERDRIVE?: { connectionString: string }
    /** Cloudflare's email service (wrangler.jsonc). The sender's domain must be turned on for sending there. */
    EMAIL?: { send(message: OutgoingEmail): Promise<unknown> }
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

/**
 * Sends an email once the visitor has been answered, so nobody waits for it. A
 * failure is logged and goes no further: the email only reports what the
 * database already holds.
 */
export function sendEmailAfterAnswering(message: OutgoingEmail): void {
  const { ctx, env } = getCloudflareContext()
  if (!env.EMAIL) {
    console.error('An email was not sent: this Worker has no EMAIL binding.')
    return
  }
  ctx.waitUntil(env.EMAIL.send(message).catch((error: unknown) => console.error('An email was not sent.', error)))
}
