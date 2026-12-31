import { jwtVerify } from 'jose'
import { extractJWT } from 'payload'

import { isAdminAllowedEmail, readAdminAllowedEmails } from './adminAllowlist.ts'

import type { AuthStrategy, Config } from 'payload'

/** The email a session was issued to, or null when the token is missing, forged or expired. */
async function readSessionEmail(token: string | null, secret: string): Promise<string | null> {
  if (!token) return null
  try {
    const { payload: claims } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'] })
    return typeof claims.email === 'string' ? claims.email : null
  } catch {
    // Visitor-supplied input: a token that does not verify is simply not a session.
    return null
  }
}

/**
 * Recognises an editor by the session Google sign-in issued, on every request.
 * It stands in for the OAuth plugin's own check, which created the user again when
 * the row was gone, so someone removed from the users came back by keeping a tab
 * open. The allowlist is asked here too, not only at sign-in, because a session
 * renews itself for as long as the admin is open.
 */
export const authenticateAdminSession: AuthStrategy['authenticate'] = async ({ headers, payload, strategyName }) => {
  const email = await readSessionEmail(extractJWT({ headers, payload }), payload.secret)
  if (!email || !isAdminAllowedEmail(email, readAdminAllowedEmails())) return { user: null }

  const { docs } = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  const user = docs[0]
  return { user: user ? { ...user, collection: 'users', _strategy: strategyName } : null }
}

/** Goes after the OAuth plugin in the plugin list, to replace the session check it adds. */
export function checkSessionsAgainstUsers(strategyName: string) {
  const replace = (strategy: AuthStrategy): AuthStrategy =>
    strategy.name === strategyName ? { ...strategy, authenticate: authenticateAdminSession } : strategy

  return (config: Config): Config => ({
    ...config,
    collections: config.collections?.map((collection) =>
      collection.slug === 'users' && typeof collection.auth === 'object'
        ? { ...collection, auth: { ...collection.auth, strategies: collection.auth.strategies?.map(replace) } }
        : collection,
    ),
  })
}
