import { describe, expect, it } from 'vitest'

import { withStoredPageHeaders } from './storedPageHeaders'

describe('withStoredPageHeaders', () => {
  it('has browsers check a stored page on every visit', async () => {
    const answer = withStoredPageHeaders(
      new Response('page', { headers: { 'x-opennext-cache': 'HIT', 'Cache-Control': 's-maxage=31536000, stale-while-revalidate=2592000' } }),
    )
    expect(answer.headers.get('Cache-Control')).toBe('public, max-age=0, must-revalidate')
    expect(await answer.text()).toBe('page')
  })

  it("leaves a visitor's own page alone", () => {
    const own = new Response('cart', { headers: { 'Cache-Control': 'private, no-store' } })
    expect(withStoredPageHeaders(own)).toBe(own)
  })
})
