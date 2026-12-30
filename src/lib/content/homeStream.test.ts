import { describe, expect, it } from 'vitest'

import { buildNewsStream } from '@/lib/content/homeStream'

function announcement(id: number, startsAt: string) {
  return { id, title: `Announcement ${id}`, startsAt }
}

function event(id: number, startsAt: string) {
  return { id, title: `Event ${id}`, startsAt }
}

describe('buildNewsStream', () => {
  it('puts announcements before events', () => {
    const result = buildNewsStream([announcement(1, '2026-09-01T10:00:00.000Z')], [event(2, '2026-12-01T10:00:00.000Z')])

    expect(result.map(({ id, kind }) => [id, kind])).toEqual([
      ['1', 'announcement'],
      ['2', 'event'],
    ])
  })

  it('keeps the order each list arrives in', () => {
    const result = buildNewsStream(
      [announcement(1, '2026-09-20T10:00:00.000Z'), announcement(2, '2026-09-01T10:00:00.000Z')],
      [event(3, '2026-12-01T10:00:00.000Z'), event(4, '2026-10-01T10:00:00.000Z')],
    )

    expect(result.map(({ id }) => id)).toEqual(['1', '2', '3', '4'])
  })

  it('normalises an item with no image and no link', () => {
    const [result] = buildNewsStream([announcement(1, '2026-09-20T10:00:00.000Z')], [])

    expect(result).toMatchObject({ image: null, mobileImage: null, link: null, location: null, days: null, phone: null })
  })

  it('carries a portrait poster for phones beside the main image', () => {
    const media = { id: 7, updatedAt: '2026-11-29T10:00:00.000Z', createdAt: '2026-11-29T10:00:00.000Z' }
    const [result] = buildNewsStream([{ ...announcement(1, '2026-09-20T10:00:00.000Z'), mobileImage: media }], [])

    expect(result.mobileImage).toEqual(media)
  })

  it('carries when, where and whom to call, treating blank fields as absent', () => {
    const lesson = { ...announcement(1, '2026-12-03T10:00:00.000Z'), days: 'Every Thursday', time: '20:00', location: ' ', phone: '' }
    const [result] = buildNewsStream([lesson], [])

    expect(result).toMatchObject({ days: 'Every Thursday', time: '20:00', location: null, phone: null })
  })

  it('drops an incomplete link', () => {
    const item = { ...announcement(1, '2026-09-20T10:00:00.000Z'), link: { label: 'Details' } }
    const [result] = buildNewsStream([item], [])

    expect(result.link).toBeNull()
  })

  it('leaves out an item with no title in the language being read, rather than showing it in another', () => {
    const hebrewOnly = { ...announcement(1, '2026-09-20T10:00:00.000Z'), title: null, displayTitle: 'שיעור חדש' }
    const blank = { ...event(2, '2026-12-01T10:00:00.000Z'), title: ' ' }

    expect(buildNewsStream([hebrewOnly], [blank, event(3, '2026-12-02T10:00:00.000Z')]).map(({ id }) => id)).toEqual(['3'])
  })

  it('returns an empty stream for empty input', () => {
    expect(buildNewsStream([], [])).toEqual([])
  })
})
