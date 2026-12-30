import { describe, expect, it } from 'vitest'

import { inLanguages, languagesWritten, summariseNews } from '@/lib/admin/newsSummary'

const NOW = new Date('2026-12-30T10:00:00.000Z')

const HILULA = {
  title: { he: 'הילולת הרמח״ל', en: '  ', fr: 'Hiloula du Ramhal' },
  startsAt: '2027-05-03T16:30:00.000Z',
  artwork: 7,
}

describe('the summary at the top of an announcement or event', () => {
  it('says whether it is on the homepage, and in which languages', () => {
    expect(summariseNews('event', HILULA, NOW)).toEqual({ status: 'shown', writtenIn: ['he', 'fr'], notWrittenIn: ['en'] })
  })

  it('reads an empty item without failing', () => {
    expect(summariseNews('announcement', null, NOW)).toEqual({ status: 'noPicture', writtenIn: [], notWrittenIn: ['he', 'en', 'fr'] })
  })
})

describe('languagesWritten', () => {
  it('counts a language only when its title holds words', () => {
    expect(languagesWritten({ he: 'כותרת', en: '', fr: null })).toEqual(['he'])
    expect(languagesWritten(undefined)).toEqual([])
  })
})

describe('inLanguages', () => {
  it('joins the languages as a Hebrew sentence does', () => {
    expect(inLanguages(['he'])).toBe('בעברית')
    expect(inLanguages(['en', 'fr'])).toBe('באנגלית ובצרפתית')
    expect(inLanguages(['he', 'en', 'fr'])).toBe('בעברית, באנגלית ובצרפתית')
  })
})
