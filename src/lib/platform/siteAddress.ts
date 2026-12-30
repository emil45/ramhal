/**
 * Hosts that serve this same site beside the one in SERVER_URL. Listed, never
 * taken from the request alone: the Host header is the visitor's to write, and
 * these addresses are where payments and sign-ins send a browser back to.
 */
const OTHER_HOSTS = ['ramhal.com', 'ramhal.ramhal.workers.dev']

/**
 * The address a request arrived on, or SERVER_URL when it is not one of this
 * site's. A browser leaving for Google or a payment page must come back to the
 * address it left from: its cookies are there, and while a domain's old DNS
 * answers live on, another address may show that visitor a different site.
 */
export function siteUrlForHost(serverUrl: string, hostHeader: string | null): string {
  const host = hostHeader?.toLowerCase()
  return host && OTHER_HOSTS.includes(host) ? `https://${host}` : serverUrl
}
