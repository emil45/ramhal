import { describe, expect, it } from 'vitest'

import { summariseBook } from '@/lib/admin/bookSummary'
import { hasWrittenText } from '@/lib/admin/readDocument'
import { formatPrice } from '@/lib/shop/price'

function paragraph(text: string) {
  return { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] } }
}

const RATES = { USD: 3.2, EUR: 3.5 }

const HAGGADAH = {
  id: 42,
  urlSlug: 'הגדה-של-פסח',
  title: { he: 'הגדה של פסח לרמח״ל', en: null, fr: 'La Haggada du Ramhal' },
  subtitle: { he: 'עם פירוש כתר מרדכי', en: null, fr: null },
  creatorCredit: { he: null, en: null, fr: 'Rav Mordekhai Chriqui' },
  publisherName: { he: null, en: null, fr: null },
  description: { he: paragraph('ההגדה עם ביאורי הרמח״ל.'), en: null, fr: paragraph('  ') },
  cover: { url: '/media/front.jpg', sizes: { card: { url: '/media/front-800.jpg' } } },
  gallery: [{ image: { url: '/media/angle.jpg' } }],
  colors: [
    { name: ' חום ', swatch: '#5a2d1b' },
    { name: 'לבן', swatch: '#f4f1ea' },
  ],
  previewPdf: { url: '/media/sample.pdf' },
  price: 80,
  priceBeforeSale: 100,
  bookLanguage: 'he',
  category: { title: { he: 'סידורים ומחזורים', en: 'Siddurim', fr: 'Sidourim' } },
  fromInstitute: true,
  markedNew: true,
  featuredOnHomepage: false,
  inStock: true,
  needsReview: false,
}

describe('the book summary at the top of a book', () => {
  it('names the book in Hebrew first, and fills a missing credit from another language', () => {
    const summary = summariseBook(HAGGADAH, RATES)
    expect(summary.title).toBe('הגדה של פסח לרמח״ל')
    expect(summary.subtitle).toBe('עם פירוש כתר מרדכי')
    expect(summary.creatorCredit).toBe('Rav Mordekhai Chriqui')
    expect(summary.bookLanguage).toBe('עברית')
    expect(summary.category).toBe('סידורים ומחזורים')
  })

  it('shows the photograph the shop shows, at card size when there is one', () => {
    expect(summariseBook(HAGGADAH, RATES).coverUrl).toBe('/media/front-800.jpg')
    expect(summariseBook({ ...HAGGADAH, cover: null }, RATES).coverUrl).toBe('/media/angle.jpg')
    expect(summariseBook({ ...HAGGADAH, cover: 7, gallery: [] }, RATES).coverUrl).toBeNull()
  })

  it('shows the one shekel price in every currency, with the earlier price beside it during a sale', () => {
    const summary = summariseBook(HAGGADAH, RATES)
    expect(summary.prices).toEqual([
      { currency: 'ILS', price: formatPrice(80, 'ILS', 'he'), priceBeforeSale: formatPrice(100, 'ILS', 'he') },
      { currency: 'EUR', price: formatPrice(23, 'EUR', 'he'), priceBeforeSale: formatPrice(29, 'EUR', 'he') },
      { currency: 'USD', price: formatPrice(25, 'USD', 'he'), priceBeforeSale: formatPrice(32, 'USD', 'he') },
    ])
    expect(summary.isOnSale).toBe(true)
    expect(summariseBook({ ...HAGGADAH, priceBeforeSale: null }, RATES).isOnSale).toBe(false)
  })

  it('tells, for each site language, whether the book has a title and a written description there', () => {
    const summary = summariseBook(HAGGADAH, RATES)
    expect(summary.languages.map(({ locale, title, hasDescription }) => ({ locale, title, hasDescription }))).toEqual([
      { locale: 'he', title: 'הגדה של פסח לרמח״ל', hasDescription: true },
      { locale: 'en', title: '', hasDescription: false },
      { locale: 'fr', title: 'La Haggada du Ramhal', hasDescription: false },
    ])
    expect(summary.languages[2].sitePath).toBe('/fr/livre/הגדה-של-פסח')
  })

  it('lists what is worth completing: a missing photograph, and a description missing where the book has a title', () => {
    expect(summariseBook(HAGGADAH, RATES).missing).toEqual(['אין תיאור בצרפתית'])
    expect(summariseBook({ ...HAGGADAH, cover: null, gallery: [] }, RATES).missing).toContain('אין תמונת עטיפה')
  })

  it('names the publisher: the institute, the institute with a partner, or the other publisher', () => {
    expect(summariseBook(HAGGADAH, RATES).publisher).toBe('מכון רמח״ל')
    expect(summariseBook({ ...HAGGADAH, publisherName: { he: 'פלדהיים' } }, RATES).publisher).toBe('מכון רמח״ל ופלדהיים')
    expect(summariseBook({ ...HAGGADAH, fromInstitute: false, publisherName: { he: 'פלדהיים' } }, RATES).publisher).toBe('פלדהיים')
    expect(summariseBook({ ...HAGGADAH, fromInstitute: false }, RATES).publisher).toBe('הוצאה אחרת')
  })

  it('says where the shop shows the book, since it opens on books in its own language', () => {
    const placement = (changes: object) => summariseBook({ ...HAGGADAH, ...changes }, RATES).shopPlacement
    expect(placement({})).toBe('מופיע מיד כשנכנסים לחנות בעברית')
    expect(placement({ bookLanguage: 'he-fr' })).toBe('מופיע מיד כשנכנסים לחנות בעברית')
    expect(placement({ bookLanguage: 'fr' })).toContain('מופיע מיד בחנות בצרפתית')
    expect(placement({ bookLanguage: 'fr' })).toContain('׳כל השפות׳')
    expect(placement({ bookLanguage: 'en' })).not.toContain('בצרפתית')
    expect(placement({ inStock: false })).toContain('מוסתר מהחנות')
  })

  it('reads colours, pictures and the sample PDF', () => {
    const summary = summariseBook(HAGGADAH, RATES)
    expect(summary.colours).toEqual([
      { name: 'חום', swatch: '#5a2d1b' },
      { name: 'לבן', swatch: '#f4f1ea' },
    ])
    expect(summary.imageCount).toBe(2)
    expect(summary.samplePdfUrl).toBe('/media/sample.pdf')
  })

  it('reads an empty book without throwing', () => {
    const summary = summariseBook(undefined, RATES)
    expect(summary.title).toBe('')
    expect(summary.prices).toEqual([])
    expect(summary.inStock).toBe(true)
    expect(summary.languages.every((language) => language.sitePath === null)).toBe(true)
  })
})

describe('whether rich text holds anything', () => {
  it('ignores empty and whitespace-only paragraphs', () => {
    expect(hasWrittenText(paragraph(''))).toBe(false)
    expect(hasWrittenText(paragraph(' \n '))).toBe(false)
    expect(hasWrittenText(null)).toBe(false)
    expect(hasWrittenText(paragraph('תוכן'))).toBe(true)
  })
})
