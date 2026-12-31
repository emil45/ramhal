/** Cloudflare's rate limiting binding: counts what one key sent within the period set in wrangler.jsonc. */
export type SubmissionLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> }

const RETRY_AFTER_SECONDS = 60

// Payment notices come from one address each, and editors work fast; both prove who they are. A change to the cart
// writes nothing to the database.
const TRUSTED_ELSEWHERE = /^\/(api|admin)(\/|$)/

/** Whether a request is a visitor sending something, such as an order. */
export function isVisitorSubmission(request: Request): boolean {
  return request.method === 'POST' && !TRUSTED_ELSEWHERE.test(new URL(request.url).pathname)
}

/**
 * The refusal for an address that sends far more than a person can, or null.
 * Every submission writes to the database, whose free hours and storage are limited.
 */
export async function refuseTooManySubmissions(request: Request, limiter: SubmissionLimiter): Promise<Response | null> {
  const visitorAddress = request.headers.get('CF-Connecting-IP')
  if (!visitorAddress || !isVisitorSubmission(request)) return null
  const { success } = await limiter.limit({ key: visitorAddress })
  if (success) return null
  return new Response('Too many requests. Please try again in a minute.', {
    status: 429,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': String(RETRY_AFTER_SECONDS) },
  })
}
