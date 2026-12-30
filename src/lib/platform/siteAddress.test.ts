import { describe, expect, it } from 'vitest'

import { siteUrlForHost } from '@/lib/platform/siteAddress'

const SERVER_URL = 'https://www.ramhal.com'

describe('siteUrlForHost', () => {
  it.each([
    ['ramhal.ramhal.workers.dev', 'https://ramhal.ramhal.workers.dev'],
    ['Ramhal.com', 'https://ramhal.com'],
  ])('keeps a visitor of %s on that address', (host, expected) => {
    expect(siteUrlForHost(SERVER_URL, host)).toBe(expected)
  })

  it.each(['www.ramhal.com', 'attacker.example', 'ramhal.com.attacker.example', '', null])('answers SERVER_URL for %s', (host) => {
    expect(siteUrlForHost(SERVER_URL, host)).toBe(SERVER_URL)
  })
})
