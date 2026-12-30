import { describe, expect, it } from 'vitest'

import { inLanguages, summariseNews } from '@/lib/admin/newsSummary'

const NOW = new Date('2026-12-30T10:00:00.000Z')

const HILULA = {
  title: { he: 'הילולת הרמח״ל', en: '  ', fr: 'Hiloula du Ramhal' },
  startsAt: '2027-05-03T16:30:00.000Z',
  artwork: { he: 7 },
}

describe('the summary of an announcement or event', () => {
  it('says whether it is on the homepage, and in which languages', () => {
    expect(summariseNews('event', HILULA, NOW)).toMatchObject({ status: 'shown', shownIn: ['he', 'fr'], notWrittenIn: ['en'], withoutPictureIn: [] })
  })

  it('says which languages are shown with the Hebrew picture', () => {
    expect(summariseNews('event', HILULA, NOW).withHebrewPictureIn).toEqual(['fr'])
    expect(summariseNews('event', { ...HILULA, image: { fr: 8 } }, NOW).withHebrewPictureIn).toEqual([])
  })

  it('does not lend the picture of another language to Hebrew', () => {
    const frenchPictureOnly = { ...HILULA, artwork: { fr: 8 } }
    expect(summariseNews('event', frenchPictureOnly, NOW)).toMatchObject({
      status: 'shown',
      shownIn: ['fr'],
      withoutPictureIn: ['he'],
      hebrewPicture: null,
      leadingPicture: { mediaId: 8, kind: 'photograph' },
    })
  })

  it('reads an empty item without failing', () => {
    expect(summariseNews('announcement', null, NOW)).toMatchObject({ status: 'noPicture', shownIn: [], notWrittenIn: ['he', 'en', 'fr'], leadingPicture: null })
  })
})

describe('inLanguages', () => {
  it('joins the languages as a Hebrew sentence does', () => {
    expect(inLanguages(['he'])).toBe('בעברית')
    expect(inLanguages(['en', 'fr'])).toBe('באנגלית ובצרפתית')
    expect(inLanguages(['he', 'en', 'fr'])).toBe('בעברית, באנגלית ובצרפתית')
  })
})
