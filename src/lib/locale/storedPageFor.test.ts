import { describe, expect, it } from 'vitest'

import {
  bookPath, cartPath, cataloguePath, contactPath, coursesPath, donatePath, localePath, questionsPath, recordedSeriesPath, recordingsPath,
} from '@/lib/locale/routes'
import { LOCALES } from '@/lib/locale/locale'
import { storedPageFor } from '@/lib/locale/storedPageFor'

describe('storedPageFor', () => {
  it.each(LOCALES)('leaves every page of the site alone in %s', (locale) => {
    const pages = [
      localePath(locale, '/'), cataloguePath(locale), bookPath(locale, 'מסילת-ישרים'), coursesPath(locale), recordingsPath(locale),
      recordedSeriesPath(locale, 'he-דעת-תבונות'), questionsPath(locale), donatePath(locale), contactPath(locale),
      ...['beit-ramhal', 'ramhal', 'rabbi-chriqui', 'press', 'privacy', 'checkout', 'order/token', 'mock-payment/reference', 'checkout/return/token']
        .map((path) => localePath(locale, `/${path}`)),
    ]
    for (const page of pages) {
      expect(storedPageFor(page, false), page).toBeNull()
      expect(storedPageFor(encodeURI(page), false), page).toBeNull()
    }
  })

  it('answers an address no page can have with the not-found page of its language', () => {
    expect(storedPageFor('/about', false)).toBe('/he/missing-page')
    expect(storedPageFor(encodeURI('/חנוכה.html'), false)).toBe('/he/missing-page')
    expect(storedPageFor('/pages/contact', true)).toBe('/he/missing-page')
    expect(storedPageFor('/en/institut.htm', false)).toBe('/en/missing-page')
    expect(storedPageFor('/fr/books', false)).toBe('/fr/missing-page')
    expect(storedPageFor('/he/contact', false)).toBe('/he/missing-page')
  })

  it('answers a malformed address with the not-found page', () => {
    expect(storedPageFor('/%E0%A4%A', false)).toBe('/he/missing-page')
  })

  it('shows the stored empty cart only to a visitor who has no cart', () => {
    expect(storedPageFor(cartPath('he'), false)).toBe('/he/empty-cart')
    expect(storedPageFor(cartPath('fr'), false)).toBe('/fr/empty-cart')
    expect(storedPageFor(cartPath('he'), true)).toBeNull()
  })

  it('gives the stored pages no address of their own', () => {
    expect(storedPageFor('/empty-cart', false)).toBe('/he/missing-page')
    expect(storedPageFor('/en/missing-page', false)).toBe('/en/missing-page')
  })
})
