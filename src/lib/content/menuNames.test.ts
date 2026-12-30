import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { LONGEST_MENU_NAME, MENU_PAGES, resolveMenuNames } from '@/lib/content/menuNames'
import { LOCALES } from '@/lib/locale/locale'

const siteNames = getDictionary('fr').nav

describe('resolveMenuNames', () => {
  it('uses the site’s own names until an editor writes any', () => {
    expect(resolveMenuNames(undefined, siteNames).catalogue).toBe('Livres')
    expect(resolveMenuNames({ catalogue: null }, siteNames).catalogue).toBe('Livres')
  })

  it('replaces only the names the editor wrote', () => {
    const names = resolveMenuNames({ catalogue: 'Librairie' }, siteNames)
    expect(names.catalogue).toBe('Librairie')
    expect(names.courses).toBe('Cours vidéo')
  })

  it('never leaves a link without a name', () => {
    expect(resolveMenuNames({ donate: '', contact: '   ' }, siteNames)).toMatchObject({
      donate: 'Faire un don',
      contact: 'Nous contacter',
    })
  })
})

describe('the site’s own menu names', () => {
  it.each(LOCALES)('can be saved from the admin as they are in %s', (locale) => {
    for (const page of MENU_PAGES) expect(getDictionary(locale).nav[page].length).toBeLessThanOrEqual(LONGEST_MENU_NAME)
  })
})
