import { describe, expect, it } from 'vitest'

import { bookPath, cataloguePath, contactPath, coursesPath, donatePath, localizedPagePath, localePath, questionsPath } from '@/lib/locale/routes'

describe('localePath', () => {
  it('gives Hebrew no prefix', () => {
    expect(localePath('he', '/')).toBe('/')
    expect(localePath('he', '/cart')).toBe('/cart')
  })

  it('prefixes every other locale', () => {
    expect(localePath('en', '/')).toBe('/en')
    expect(localePath('fr', '/cart')).toBe('/fr/cart')
  })
})

describe('bookPath', () => {
  it('uses each locale’s own word for "book"', () => {
    expect(bookPath('he', 'מסילת-ישרים')).toBe('/ספר/מסילת-ישרים')
    expect(bookPath('en', 'the-path-of-the-just')).toBe('/en/book/the-path-of-the-just')
    expect(bookPath('fr', 'la-voie-des-justes')).toBe('/fr/livre/la-voie-des-justes')
  })
})

describe('cataloguePath', () => {
  it('uses each locale’s own word for "books", distinct from the front page', () => {
    expect(cataloguePath('he')).toBe('/ספרים')
    expect(cataloguePath('en')).toBe('/en/books')
    expect(cataloguePath('fr')).toBe('/fr/livres')
  })
})

describe('coursesPath', () => {
  it('uses the shared courses segment under the locale root', () => {
    expect(coursesPath('he')).toBe('/courses')
    expect(coursesPath('en')).toBe('/en/courses')
    expect(coursesPath('fr')).toBe('/fr/courses')
  })
})

describe('contactPath', () => {
  it('places the shared contact segment under the locale root', () => {
    expect(contactPath('he')).toBe('/contact')
    expect(contactPath('en')).toBe('/en/contact')
    expect(contactPath('fr')).toBe('/fr/contact')
  })

  it('stays on the contact page when the language is switched', () => {
    expect(localizedPagePath('he', 'fr', ['contact'])).toBe('/fr/contact')
  })
})

describe('donatePath', () => {
  it('places the shared donation segment under the locale root', () => {
    expect(donatePath('he')).toBe('/donate')
    expect(donatePath('en')).toBe('/en/donate')
    expect(donatePath('fr')).toBe('/fr/donate')
  })
})

describe('questionsPath', () => {
  it('places the shared questions-and-answers segment under the locale root', () => {
    expect(questionsPath('he')).toBe('/questions-and-answers')
    expect(questionsPath('en')).toBe('/en/questions-and-answers')
    expect(questionsPath('fr')).toBe('/fr/questions-and-answers')
  })
})

describe('localizedPagePath', () => {
  it('keeps shoppers on the catalogue when switching from Hebrew or to Hebrew', () => {
    expect(localizedPagePath('he', 'fr', [encodeURIComponent('ספרים')])).toBe('/fr/livres')
    expect(localizedPagePath('fr', 'en', ['livres'])).toBe('/en/books')
    expect(localizedPagePath('en', 'he', ['books'])).toBe('/ספרים')
  })

  it('carries the same book slug across locales', () => {
    const slug = 'מסילת-ישרים'
    expect(localizedPagePath('fr', 'he', ['livre', slug])).toBe(`/ספר/${slug}`)
    expect(localizedPagePath('he', 'en', ['ספר', encodeURIComponent(slug)])).toBe(`/en/book/${encodeURIComponent(slug)}`)
  })

  it('keeps a listener on the recorded lessons, which every language shares', () => {
    const slug = encodeURIComponent('דעת-תבונות')
    expect(localizedPagePath('he', 'fr', ['recordings'])).toBe('/fr/recordings')
    expect(localizedPagePath('fr', 'he', ['recordings', 'series', slug])).toBe(`/recordings/series/${slug}`)
  })

  it('keeps shared pages and falls back to home for payment links', () => {
    expect(localizedPagePath('en', 'fr', ['cart'])).toBe('/fr/cart')
    expect(localizedPagePath('en', 'fr', ['empty-cart'])).toBe('/fr/cart')
    expect(localizedPagePath('he', 'en', ['order', 'token'])).toBe('/en')
  })
})
