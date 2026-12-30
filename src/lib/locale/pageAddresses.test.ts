import { describe, expect, it } from 'vitest'

import { bookPath } from '@/lib/locale/routes'

import { pageAddresses } from './pageAddresses'

describe('pageAddresses', () => {
  it('names the page in its own language as the main one, and the same page in all three', () => {
    expect(pageAddresses('fr', (locale) => bookPath(locale, 'mesilat'))).toEqual({
      canonical: '/fr/livre/mesilat',
      languages: { he: '/ספר/mesilat', en: '/en/book/mesilat', fr: '/fr/livre/mesilat' },
    })
  })
})
