import { describe, expect, it } from 'vitest'

import { googleMapsHref, wazeHref } from '@/lib/content/mapLinks'

const ADDRESS = 'הרב רפאל קצנלבוגן 73, ירושלים'

describe('map links', () => {
  it('searches Google Maps for the address', () => {
    const url = new URL(googleMapsHref(ADDRESS))
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/search/')
    expect(url.searchParams.get('api')).toBe('1')
    expect(url.searchParams.get('query')).toBe(ADDRESS)
  })

  it('starts Waze towards the address', () => {
    const url = new URL(wazeHref(ADDRESS))
    expect(url.origin + url.pathname).toBe('https://waze.com/ul')
    expect(url.searchParams.get('q')).toBe(ADDRESS)
    expect(url.searchParams.get('navigate')).toBe('yes')
  })
})
