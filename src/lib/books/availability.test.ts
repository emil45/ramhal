import { describe, expect, it } from 'vitest'

import { isPurchasable, selectCatalogueStrip, selectFeaturedBooks, sortCatalogue } from '@/lib/books/availability'

describe('isPurchasable', () => {
  it('is purchasable when a real, positive price exists in the currency', () => {
    expect(isPurchasable({ prices: [{ amount: 5500, currency: 'ILS' }] }, 'ILS')).toBe(true)
  })

  it('is not purchasable when no price exists in the currency', () => {
    expect(isPurchasable({ prices: [{ amount: 5500, currency: 'ILS' }] }, 'EUR')).toBe(false)
  })

  it('is not purchasable when the price in that currency is a real zero', () => {
    expect(isPurchasable({ prices: [{ amount: 0, currency: 'EUR' }] }, 'EUR')).toBe(false)
  })

  it('is not purchasable when out of stock, whatever its price', () => {
    expect(isPurchasable({ prices: [{ amount: 5500, currency: 'ILS' }], inStock: false }, 'ILS')).toBe(false)
  })

  it('is purchasable when its stock was never recorded', () => {
    expect(isPurchasable({ prices: [{ amount: 5500, currency: 'ILS' }], inStock: null }, 'ILS')).toBe(true)
  })

  it('is not purchasable for a book with no prices at all', () => {
    expect(isPurchasable({ prices: [] }, 'ILS')).toBe(false)
  })
})

describe('sortCatalogue', () => {
  const purchasable = (title: string, publishedAt: string | null = null) => ({
    displayTitle: title,
    prices: [{ amount: 5000, currency: 'ILS' }],
    publishedAt,
  })
  const unpurchasable = (title: string, publishedAt: string | null = null) => ({
    displayTitle: title,
    prices: [{ amount: 0, currency: 'ILS' }],
    publishedAt,
  })

  it('places every purchasable-in-this-currency book before every other book', () => {
    const result = sortCatalogue([unpurchasable('א'), purchasable('ב'), unpurchasable('ג'), purchasable('ד')], 'ILS')
    expect(result.map((b) => b.displayTitle)).toEqual(['ב', 'ד', 'א', 'ג'])
  })

  it('orders each group by publication date, most recent first', () => {
    const result = sortCatalogue(
      [purchasable('ישן', '2020-01-01'), purchasable('חדש', '2024-01-01'), purchasable('בינוני', '2022-01-01')],
      'ILS',
    )
    expect(result.map((b) => b.displayTitle)).toEqual(['חדש', 'בינוני', 'ישן'])
  })

  it('sorts a book with no known publication date after every dated book in its group', () => {
    const result = sortCatalogue([purchasable('לא ידוע', null), purchasable('ידוע', '2020-01-01')], 'ILS')
    expect(result.map((b) => b.displayTitle)).toEqual(['ידוע', 'לא ידוע'])
  })

  it('falls back to title when dates tie, including two unknown dates', () => {
    const result = sortCatalogue([purchasable('ב'), purchasable('א')], 'ILS')
    expect(result.map((b) => b.displayTitle)).toEqual(['א', 'ב'])
  })

  it('puts books marked new first within their group, ahead of newer unmarked books', () => {
    const result = sortCatalogue(
      [
        purchasable('חדש בשוק', '2024-01-01'),
        { ...purchasable('מסומן ישן', '2020-01-01'), markedNew: true },
        { ...unpurchasable('מסומן אך לא למכירה'), markedNew: true },
        unpurchasable('לא למכירה'),
      ],
      'ILS',
    )
    expect(result.map((b) => b.displayTitle)).toEqual(['מסומן ישן', 'חדש בשוק', 'מסומן אך לא למכירה', 'לא למכירה'])
  })

  it('does not mutate the input array', () => {
    const input = [purchasable('ב'), purchasable('א')]
    sortCatalogue(input, 'ILS')
    expect(input.map((b) => b.displayTitle)).toEqual(['ב', 'א'])
  })
})

describe('selectCatalogueStrip', () => {
  const book = (title: string, extra: Record<string, unknown> = {}) => ({
    displayTitle: title,
    prices: [{ amount: 5000, currency: 'ILS' }],
    bookLanguage: 'he',
    ...extra,
  })
  const titles = (books: { displayTitle: string }[]) => books.map((b) => b.displayTitle)

  it('leads with books marked new, then books marked for the homepage, then the rest', () => {
    const result = selectCatalogueStrip(
      [book('רגיל'), book('מוצג', { featuredOnHomepage: true }), book('חדש', { markedNew: true })],
      'he',
      'ILS',
      6,
    )
    expect(titles(result)).toEqual(['חדש', 'מוצג', 'רגיל'])
  })

  it('puts books with a real photograph ahead of typeset ones among the unmarked, keeping the catalogue order otherwise', () => {
    const result = selectCatalogueStrip([book('ב'), book('א', { cover: { id: 1 } }), book('ג', { cover: 7 })], 'he', 'ILS', 6)
    expect(titles(result)).toEqual(['א', 'ב', 'ג'])
  })

  it("puts the visitor's own language before editor marks", () => {
    const result = selectCatalogueStrip(
      [book('עברי חדש', { markedNew: true }), book('צרפתי רגיל', { bookLanguage: 'fr' })],
      'fr',
      'ILS',
      6,
    )
    expect(titles(result)).toEqual(['צרפתי רגיל', 'עברי חדש'])
  })

  it('leaves out books that cannot be bought in the currency, even when marked', () => {
    const result = selectCatalogueStrip(
      [book('לא למכירה', { markedNew: true, prices: [{ amount: 0, currency: 'ILS' }] }), book('למכירה')],
      'he',
      'ILS',
      6,
    )
    expect(titles(result)).toEqual(['למכירה'])
  })

  it('stops at the limit', () => {
    const result = selectCatalogueStrip([book('א'), book('ב'), book('ג')], 'he', 'ILS', 2)
    expect(result).toHaveLength(2)
  })
})

describe('selectFeaturedBooks', () => {
  const book = (title: string, options: { amount?: number; cover?: unknown } = {}) => ({
    displayTitle: title,
    prices: [{ amount: options.amount ?? 5000, currency: 'ILS' }],
    cover: options.cover ?? null,
  })
  const scan = { url: '/cover.jpg' }

  it('features only books that can be bought in the currency', () => {
    const result = selectFeaturedBooks([book('א', { amount: 0 }), book('ב')], 'ILS', 6)
    expect(result.map((b) => b.displayTitle)).toEqual(['ב'])
  })

  it('puts books with a scanned cover ahead of typeset ones, keeping the given order within each', () => {
    const result = selectFeaturedBooks([book('א'), book('ב', { cover: scan }), book('ג'), book('ד', { cover: scan })], 'ILS', 6)
    expect(result.map((b) => b.displayTitle)).toEqual(['ב', 'ד', 'א', 'ג'])
  })

  it('does not treat an unresolved cover id as a scanned cover', () => {
    const result = selectFeaturedBooks([book('א'), book('ב', { cover: 17 })], 'ILS', 6)
    expect(result.map((b) => b.displayTitle)).toEqual(['א', 'ב'])
  })

  it('stops at the limit', () => {
    expect(selectFeaturedBooks([book('א'), book('ב'), book('ג')], 'ILS', 2)).toHaveLength(2)
  })
})
