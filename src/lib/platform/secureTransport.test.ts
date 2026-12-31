import { describe, expect, it } from 'vitest'

import { redirectToHttps, withSecurityHeaders } from './secureTransport'

describe('redirectToHttps', () => {
  it('sends an unencrypted request to the same address over HTTPS, keeping its method', () => {
    const answer = redirectToHttps(new Request('http://www.ramhal.com/cart?a=1', { method: 'POST' }))
    expect(answer?.status).toBe(308)
    expect(answer?.headers.get('Location')).toBe('https://www.ramhal.com/cart?a=1')
  })

  it('leaves an encrypted request and local development alone', () => {
    expect(redirectToHttps(new Request('https://www.ramhal.com/'))).toBeNull()
    expect(redirectToHttps(new Request('http://localhost:8787/'))).toBeNull()
  })
})

describe('withSecurityHeaders', () => {
  it('forbids other sites from framing a page, and keeps the page itself', async () => {
    const answer = withSecurityHeaders(new Response('page', { status: 404, headers: { 'Set-Cookie': 'a=1' } }))
    expect(answer.status).toBe(404)
    expect(await answer.text()).toBe('page')
    expect(answer.headers.get('Set-Cookie')).toBe('a=1')
    expect(answer.headers.get('Content-Security-Policy')).toBe("frame-ancestors 'self'")
    expect(answer.headers.get('Strict-Transport-Security')).toMatch(/^max-age=\d+$/)
  })

  it('does not replace a stricter policy the answer already carries', () => {
    const answer = withSecurityHeaders(new Response(null, { headers: { 'X-Frame-Options': 'DENY' } }))
    expect(answer.headers.get('X-Frame-Options')).toBe('DENY')
  })
})
