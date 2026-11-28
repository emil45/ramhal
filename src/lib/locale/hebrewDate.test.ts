import { describe, expect, it } from 'vitest'

import { formatHebrewDate, hebrewNumeral } from '@/lib/locale/hebrewDate'

describe('hebrewNumeral', () => {
  it('marks a single letter with a geresh', () => {
    expect(hebrewNumeral(1)).toBe('א׳')
    expect(hebrewNumeral(10)).toBe('י׳')
    expect(hebrewNumeral(400)).toBe('ת׳')
  })

  it('puts gershayim before the last of several letters', () => {
    expect(hebrewNumeral(18)).toBe('י״ח')
    expect(hebrewNumeral(30)).toBe('ל׳')
    expect(hebrewNumeral(787)).toBe('תשפ״ז')
    expect(hebrewNumeral(746)).toBe('תשמ״ו')
  })

  it('writes fifteen and sixteen without spelling a divine name', () => {
    expect(hebrewNumeral(15)).toBe('ט״ו')
    expect(hebrewNumeral(16)).toBe('ט״ז')
    expect(hebrewNumeral(115)).toBe('קט״ו')
  })

  it('refuses a number it cannot write', () => {
    expect(() => hebrewNumeral(0)).toThrow(RangeError)
    expect(() => hebrewNumeral(1000)).toThrow(RangeError)
    expect(() => hebrewNumeral(2.5)).toThrow(RangeError)
  })
})

describe('formatHebrewDate', () => {
  const eighteenKislev = new Date('2026-11-28T10:00:00Z')

  it('writes the day and year in letters on the Hebrew site', () => {
    expect(formatHebrewDate(eighteenKislev, 'he')).toBe('י״ח בכסלו תשפ״ז')
  })

  it('writes the day and year in figures in English and French', () => {
    expect(formatHebrewDate(eighteenKislev, 'en')).toBe('18 Kislev 5787')
    expect(formatHebrewDate(eighteenKislev, 'fr')).toBe('18 kislev 5787')
  })

  it("follows Jerusalem's midnight, not the server's", () => {
    expect(formatHebrewDate(new Date('2026-11-28T22:30:00Z'), 'he')).toBe('י״ט בכסלו תשפ״ז')
  })
})
