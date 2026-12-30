import { describe, expect, it } from 'vitest'

import { summariseNews } from '@/lib/admin/newsSummary'

const NOW = new Date('2026-12-30T10:00:00.000Z')

function paragraph(text: string) {
  return { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] } }
}

const HILULA = {
  title: { he: 'הילולת הרמח״ל', en: null, fr: 'Hiloula du Ramhal' },
  description: { he: paragraph('בטבריה, ליד הציון.'), en: null, fr: null },
  startsAt: '2027-05-03T16:30:00.000Z',
  time: '19:30',
  location: { he: 'טבריה', en: null, fr: null },
  artwork: { url: '/media/tiberias.jpg', sizes: { card: { url: '/media/tiberias-800.jpg' } } },
  image: { url: '/media/poster.jpg' },
}

describe('the summary at the top of an announcement or event', () => {
  it('says whether it is on the homepage and shows the picture the homepage shows', () => {
    const summary = summariseNews('event', HILULA, NOW)
    expect(summary.status).toBe('shown')
    expect(summary.pictureUrl).toBe('/media/tiberias-800.jpg')
    expect(summariseNews('event', { ...HILULA, artwork: null }, NOW).pictureUrl).toBe('/media/poster.jpg')
  })

  it('gives an event its date, and an announcement its own words for when', () => {
    expect(summariseNews('event', HILULA, NOW).details).toEqual(['3 במאי 2027, 19:30', 'טבריה'])
    expect(summariseNews('announcement', { days: { he: 'בכל יום חמישי' }, time: '20:00', startsAt: HILULA.startsAt }, NOW).details).toEqual([
      'בכל יום חמישי, 20:00',
    ])
  })

  it('tells which languages have a title and a text', () => {
    expect(summariseNews('event', HILULA, NOW).languages.map(({ locale, title, hasText }) => [locale, title, hasText])).toEqual([
      ['he', 'הילולת הרמח״ל', true],
      ['en', '', false],
      ['fr', 'Hiloula du Ramhal', false],
    ])
  })

  it('reads an empty item without failing', () => {
    expect(summariseNews('announcement', null, NOW)).toMatchObject({ title: '', status: 'noPicture', pictureUrl: null, details: [] })
  })
})
