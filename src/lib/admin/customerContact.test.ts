import { describe, expect, it } from 'vitest'

import { whatsAppHref } from '@/lib/admin/customerContact'

describe('whatsAppHref', () => {
  it('uses an international number wherever the parcel goes', () => {
    expect(whatsAppHref('+33 6 12 34 56 78', 'IL')).toBe('https://wa.me/33612345678')
    expect(whatsAppHref('0033612345678', 'FR')).toBe('https://wa.me/33612345678')
    expect(whatsAppHref('972-50-123-4567', 'IL')).toBe('https://wa.me/972501234567')
  })

  it('reads a local number on an order to Israel as an Israeli one', () => {
    expect(whatsAppHref('050-123-4567', 'IL')).toBe('https://wa.me/972501234567')
  })

  it('does not guess the country of a local number on an order abroad', () => {
    expect(whatsAppHref('06 12 34 56 78', 'FR')).toBeNull()
  })

  it('offers no link for something that is not a number', () => {
    expect(whatsAppHref('', 'IL')).toBeNull()
    expect(whatsAppHref('0123', 'IL')).toBeNull()
  })
})
