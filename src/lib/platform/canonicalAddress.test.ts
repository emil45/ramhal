import { describe, expect, it } from 'vitest'

import { findCanonicalAddress } from '@/lib/platform/canonicalAddress'

const SERVER_URL = 'https://www.ramhal.com'

describe('findCanonicalAddress', () => {
  it.each(['ramhal.com', 'RAMHAL.com', 'ramhal.ramhal.workers.dev'])('sends %s to the same page on the main address', (host) => {
    expect(findCanonicalAddress(SERVER_URL, { host, pathname: '/en/books', search: '?page=2' })).toBe(
      'https://www.ramhal.com/en/books?page=2',
    )
  })

  it.each(['www.ramhal.com', 'localhost:3000', '192.168.1.5:3000', 'notramhal.com', null])('leaves %s alone', (host) => {
    expect(findCanonicalAddress(SERVER_URL, { host, pathname: '/', search: '' })).toBeNull()
  })

  it('leaves a secondary address alone while it is the main one', () => {
    const host = 'ramhal.ramhal.workers.dev'
    expect(findCanonicalAddress(`https://${host}`, { host, pathname: '/', search: '' })).toBeNull()
  })
})
