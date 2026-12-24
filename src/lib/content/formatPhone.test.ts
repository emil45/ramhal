import { describe, expect, it } from 'vitest'

import { formatPhone } from '@/lib/content/formatPhone'

describe('formatPhone', () => {
  it('groups an Israeli mobile number as 05x-xxx-xxxx however it was typed', () => {
    expect(formatPhone('0541-234-567')).toBe('054-123-4567')
    expect(formatPhone('0541234567')).toBe('054-123-4567')
    expect(formatPhone('054 123 4567')).toBe('054-123-4567')
  })

  it('groups an Israeli landline as 0x-xxx-xxxx', () => {
    expect(formatPhone('02-12-34-567')).toBe('02-123-4567')
  })

  it('leaves an international number as typed', () => {
    expect(formatPhone('+972-2-123-4567')).toBe('+972-2-123-4567')
    expect(formatPhone('+33 6 12 34 56 78')).toBe('+33 6 12 34 56 78')
  })

  it('leaves anything that is not one complete number as typed', () => {
    expect(formatPhone('054-123-456')).toBe('054-123-456')
    expect(formatPhone('054-1234567 (דוד)')).toBe('054-1234567 (דוד)')
  })
})
