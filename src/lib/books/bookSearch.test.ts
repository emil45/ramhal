import { describe, expect, it } from 'vitest'

import { filterCatalogue, normalizeForSearch } from '@/lib/books/bookSearch'

describe('normalizeForSearch', () => {
  it('treats gershayim, ASCII quote, and no quote as the same text', () => {
    expect(normalizeForSearch('רמח״ל')).toBe(normalizeForSearch('רמח"ל'))
    expect(normalizeForSearch('רמח"ל')).toBe(normalizeForSearch('רמחל'))
  })

  it('is case-insensitive', () => {
    expect(normalizeForSearch('Mesillat Yesharim')).toBe(normalizeForSearch('MESILLAT YESHARIM'))
  })

  it('ignores French accents and curly quotes', () => {
    expect(normalizeForSearch('L’Épître')).toBe(normalizeForSearch("l'epitre"))
  })

  it('reads a maqaf as a space', () => {
    expect(normalizeForSearch('בית־המקדש')).toBe(normalizeForSearch('בית המקדש'))
  })
})

describe('filterCatalogue', () => {
  const entries = [
    { bookLanguage: 'he', categorySlug: 'hebrew-books', title: 'רמח״ל - מסילת ישרים' },
    { bookLanguage: 'fr', categorySlug: 'french-books', title: "L'essence de la Torah" },
    { bookLanguage: 'he', categorySlug: 'siddurim-machzorim', title: 'סידור כוונות' },
  ]

  it('finds a gershayim title by an ASCII-quote query', () => {
    const result = filterCatalogue(entries, { query: 'רמח"ל' })
    expect(result).toHaveLength(1)
    expect(result[0].title).toContain('מסילת ישרים')
  })

  it('filters by category', () => {
    expect(filterCatalogue(entries, { categorySlug: 'french-books' })).toHaveLength(1)
  })

  it('filters by book language', () => {
    expect(filterCatalogue(entries, { bookLanguage: 'he' })).toHaveLength(2)
  })

  it('finds a bilingual book under each of its languages', () => {
    const bilingual = { bookLanguage: 'he-fr', categorySlug: null, title: 'La voix des justes' }
    expect(filterCatalogue([...entries, bilingual], { bookLanguage: 'he' })).toContain(bilingual)
    expect(filterCatalogue([...entries, bilingual], { bookLanguage: 'fr' })).toContain(bilingual)
    expect(filterCatalogue([...entries, bilingual], { bookLanguage: 'he-fr' })).toEqual([bilingual])
  })

  it('combines filters', () => {
    expect(filterCatalogue(entries, { bookLanguage: 'he', query: 'סידור' })).toHaveLength(1)
  })

  it('returns everything when no filter is set', () => {
    expect(filterCatalogue(entries, {})).toHaveLength(3)
  })
})

describe('searching with small mistakes', () => {
  const titles = ['רמח״ל - מסילת ישרים', 'דעת תבונות', 'דרך חכמה', 'דרך תבונות השלם', 'אור הגנוז', 'זוהר השלם', 'La Kabbale de la réparation']
  const entries = titles.map((title) => ({ bookLanguage: 'he', categorySlug: null, title }))
  const search = (query: string) => filterCatalogue(entries, { query }).map((entry) => entry.title)

  it.each([
    ['a missing letter', 'מסלת ישרים'],
    ['an extra letter', 'מסיילת ישרים'],
    ['a wrong letter', 'מסילט ישרים'],
    ['two swapped letters', 'מסלית ישרים'],
    ['a mistake in each word', 'מסלת ישירים'],
    ['a word still being typed', 'מסלת יש'],
    ['words in another order', 'ישרים מסילת'],
  ])('forgives %s', (_, query) => {
    expect(search(query)).toEqual(['רמח״ל - מסילת ישרים'])
  })

  it('forgives two mistakes in a long word', () => {
    expect(search('reparasion')).toEqual(['La Kabbale de la réparation'])
    expect(search('repparasion')).toEqual(['La Kabbale de la réparation'])
  })

  it('does not add lookalikes to a correct search', () => {
    expect(search('דעת תבונות')).toEqual(['דעת תבונות'])
  })

  it('requires every word to match', () => {
    expect(search('מסלת חכמה')).toEqual([])
  })

  it('accepts a short word spelled without its vav or yod', () => {
    expect(search('זהר')).toEqual(['זוהר השלם'])
  })

  it('does not guess at short words', () => {
    expect(search('סוף')).toEqual([])
  })

  it('finds nothing for an unrelated word', () => {
    expect(search('ירושלים')).toEqual([])
  })
})
