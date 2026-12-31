import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { HOME_OPENING_TEXTS, LONGEST_HOME_OPENING_TEXT, resolveHomeOpening } from '@/lib/content/homeOpening'
import { LOCALES } from '@/lib/locale/locale'

const siteTexts = getDictionary('en').home

describe('resolveHomeOpening', () => {
  it('uses the site’s own words until an editor writes any', () => {
    expect(resolveHomeOpening(undefined, siteTexts).heroTitle).toBe('The works of the Ramhal.')
    expect(resolveHomeOpening({ heroTitle: null }, siteTexts).heroTitle).toBe('The works of the Ramhal.')
  })

  it('replaces only the words the editor wrote', () => {
    const opening = resolveHomeOpening({ heroTitle: 'Welcome' }, siteTexts)
    expect(opening.heroTitle).toBe('Welcome')
    expect(opening.heroSecondLine).toBe('From our beit midrash to you.')
  })

  it('brings the site’s own words back when a field is emptied', () => {
    expect(resolveHomeOpening({ heroTitle: '', tagline: '   ' }, siteTexts)).toMatchObject({
      heroTitle: siteTexts.heroTitle,
      tagline: siteTexts.tagline,
    })
  })
})

describe('the site’s own opening words', () => {
  it.each(LOCALES)('can be saved from the admin as they are in %s', (locale) => {
    for (const text of HOME_OPENING_TEXTS) {
      expect(getDictionary(locale).home[text].length).toBeLessThanOrEqual(LONGEST_HOME_OPENING_TEXT[text])
    }
  })
})
