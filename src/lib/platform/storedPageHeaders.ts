/** The header the Cloudflare adapter puts on a page it answered from its store. */
const STORED_PAGE_HEADER = 'x-opennext-cache'

/**
 * Has browsers ask again on every visit for a page that came from the store. The
 * adapter lets them reuse such a page for a month while checking for a newer one,
 * so a returning visitor could see it as it was before an editor's save, or
 * pointing at scripts that a later deployment removed.
 */
export function withStoredPageHeaders(response: Response): Response {
  if (!response.headers.has(STORED_PAGE_HEADER)) return response
  const answer = new Response(response.body, response)
  answer.headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
  return answer
}
