import { describe, expect, it } from 'vitest'

import { isInLanguage } from '@/lib/books/bookLanguages'

describe('isInLanguage', () => {
  it('puts a book in one language under that language only', () => {
    expect(isInLanguage('fr', 'fr')).toBe(true)
    expect(isInLanguage('fr', 'he')).toBe(false)
  })

  it('puts a bilingual edition under each site language it holds, and under its own name', () => {
    expect(isInLanguage('he-fr', 'he')).toBe(true)
    expect(isInLanguage('he-fr', 'fr')).toBe(true)
    expect(isInLanguage('he-fr', 'he-fr')).toBe(true)
    expect(isInLanguage('he-fr', 'en')).toBe(false)
    expect(isInLanguage('aramaic-fr', 'fr')).toBe(true)
    expect(isInLanguage('aramaic-fr', 'he')).toBe(false)
  })

  it('keeps a book of unknown language out of every language', () => {
    expect(isInLanguage('unknown', 'he')).toBe(false)
    expect(isInLanguage('unknown', 'fr')).toBe(false)
  })
})
