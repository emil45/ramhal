import { describe, expect, it } from 'vitest'

import { newsStatus } from '@/lib/admin/newsStatus'

const NOW = new Date('2026-12-30T10:00:00.000Z')
const LAST_WEEK = '2026-12-23T10:00:00.000Z'
const NEXT_WEEK = '2027-01-06T10:00:00.000Z'

describe('whether a news item is on the homepage', () => {
  it('is shown when it appears in any language', () => {
    expect(newsStatus('event', ['fr'], NEXT_WEEK, NOW)).toBe('shown')
  })

  it('is not shown when no language has a picture, whatever its date', () => {
    expect(newsStatus('announcement', [], NEXT_WEEK, NOW)).toBe('noPicture')
    expect(newsStatus('event', [], LAST_WEEK, NOW)).toBe('noPicture')
  })

  it('points out an event whose day is over, because it stays until it is deleted', () => {
    expect(newsStatus('event', ['he'], LAST_WEEK, NOW)).toBe('past')
  })

  it('never calls an announcement past: its date only orders the list', () => {
    expect(newsStatus('announcement', ['he'], LAST_WEEK, NOW)).toBe('shown')
  })
})
