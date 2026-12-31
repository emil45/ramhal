export type BotCheckConfig = {
  /** Public: the browser needs it to show the check. */
  siteKey: string
  secretKey: string
}

/**
 * The keys of the Cloudflare Turnstile widget that guards the checkout, or null
 * for a deployment without one, such as local development. One key without the
 * other is an error: the check would look as if it were on and stop nobody, or
 * refuse every customer.
 */
export function readBotCheckConfig(env: Record<string, string | undefined>): BotCheckConfig | null {
  const siteKey = env.TURNSTILE_SITE_KEY
  const secretKey = env.TURNSTILE_SECRET_KEY
  if (!siteKey && !secretKey) return null
  if (!siteKey || !secretKey) {
    throw new Error(`The checkout's bot check is half configured: ${siteKey ? 'TURNSTILE_SECRET_KEY' : 'TURNSTILE_SITE_KEY'} not set. See .env.example.`)
  }
  return { siteKey, secretKey }
}
