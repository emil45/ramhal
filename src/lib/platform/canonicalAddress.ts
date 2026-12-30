/**
 * Addresses that reach this site beside its own. Listed rather than "anything
 * that is not SERVER_URL", so opening a local build by IP address keeps working.
 */
const SECONDARY_HOSTS = ['ramhal.com', 'ramhal.ramhal.workers.dev']

/**
 * Where a request that arrived on a secondary address belongs, or null when it
 * is already on the right one. One address matters beyond search engines:
 * signing in to the admin starts and ends on SERVER_URL, so it fails for
 * somebody who started on another.
 */
export function findCanonicalAddress(serverUrl: string, requestUrl: { host: string | null; pathname: string; search: string }): string | null {
  const host = requestUrl.host?.toLowerCase()
  if (!host || !SECONDARY_HOSTS.includes(host) || host === new URL(serverUrl).host) return null
  return `${serverUrl}${requestUrl.pathname}${requestUrl.search}`
}
