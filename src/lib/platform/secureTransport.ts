const SECONDS_PER_YEAR = 365 * 24 * 3600

/**
 * What browsers are told with every answer. HSTS covers this host only, not every
 * subdomain, because the domain's other services are not this site's to decide for.
 */
const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': `max-age=${SECONDS_PER_YEAR}`,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Nobody may show this site, the admin above all, inside a page of their own. The second is for older browsers.
  'Content-Security-Policy': "frame-ancestors 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
}

/** The same address over HTTPS, for a request that came without it; null for one that is already private. */
export function redirectToHttps(request: Request): Response | null {
  const url = new URL(request.url)
  if (url.protocol !== 'http:' || url.hostname === 'localhost') return null
  url.protocol = 'https:'
  // 308 keeps the method, so a form or a payment notice is sent again as it was.
  return new Response(null, { status: 308, headers: { Location: url.href } })
}

export function withSecurityHeaders(response: Response): Response {
  const answer = new Response(response.body, response)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!answer.headers.has(name)) answer.headers.set(name, value)
  }
  return answer
}
