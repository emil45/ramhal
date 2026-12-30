import { siteUrlForHost } from '../platform/siteAddress.ts'

import type { Config, Endpoint } from 'payload'

const AUTHORIZE_PATH = '/oauth/authorize'

/** Google returns a browser only to addresses registered on its OAuth client, and this one is not. */
const ADDRESS_WITHOUT_SIGN_IN = 'https://ramhal.com'

/** Where Google sends the browser back to, for a sign-in that began on `host`. */
export function signInCallbackUrl(serverUrl: string, host: string | null): string {
  return `${siteUrlForHost(serverUrl, host)}/api/users/oauth/callback`
}

/** The redirect that starts a sign-in, changed to return to the address it began on. */
export function returnToStartingAddress(response: Response, serverUrl: string, host: string | null): Response {
  const location = response.headers.get('Location')
  if (!location) return response

  const headers = new Headers(response.headers)
  if (siteUrlForHost(serverUrl, host) === ADDRESS_WITHOUT_SIGN_IN) {
    // The sign-in's cookie must be set on the address Google returns to, so it starts over there.
    headers.delete('Set-Cookie')
    headers.set('Location', `${serverUrl}/api/users${AUTHORIZE_PATH}`)
  } else {
    const googleUrl = new URL(location)
    googleUrl.searchParams.set('redirect_uri', signInCallbackUrl(serverUrl, host))
    headers.set('Location', googleUrl.toString())
  }
  return new Response(null, { status: response.status, headers })
}

/**
 * Lets an editor sign in on every address of the site. The OAuth plugin knows
 * one address only; this goes after it in the plugin list and wraps its endpoint.
 */
export function signInOnEveryAddress(serverUrl: string) {
  const wrap = (endpoint: Endpoint): Endpoint =>
    endpoint.path === AUTHORIZE_PATH
      ? {
          ...endpoint,
          handler: async (request) => returnToStartingAddress(await endpoint.handler(request), serverUrl, request.headers.get('host')),
        }
      : endpoint

  return (config: Config): Config => ({
    ...config,
    collections: config.collections?.map((collection) =>
      collection.slug === 'users' && collection.endpoints ? { ...collection, endpoints: collection.endpoints.map(wrap) } : collection,
    ),
  })
}
