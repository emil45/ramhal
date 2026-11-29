import { describe, expect, it } from 'vitest'

import { describeSeries, formatClock, roundedLength, shelveRecordedSeries, totalKnownSeconds } from './recordings'

import type { RecordedSeriesSummary } from './recordings'

function series(overrides: Partial<RecordedSeriesSummary>): RecordedSeriesSummary {
  return {
    id: 1,
    title: 'דעת תבונות',
    slug: 'דעת-תבונות',
    language: 'he',
    topic: 'books',
    lessonCount: 10,
    totalSeconds: null,
    ...overrides,
  }
}

describe('shelving recorded series', () => {
  const hebrewBook = series({ id: 1, language: 'he', topic: 'books' })
  const hebrewFestival = series({ id: 2, language: 'he', topic: 'festivals' })
  const frenchBook = series({ id: 3, language: 'fr', topic: 'books' })

  it('puts Hebrew recordings first on the Hebrew and English sites', () => {
    expect(shelveRecordedSeries([frenchBook, hebrewBook], 'he').map((shelf) => shelf.language)).toEqual(['he', 'fr'])
    expect(shelveRecordedSeries([frenchBook, hebrewBook], 'en').map((shelf) => shelf.language)).toEqual(['he', 'fr'])
  })

  it('puts French recordings first on the French site', () => {
    expect(shelveRecordedSeries([hebrewBook, frenchBook], 'fr').map((shelf) => shelf.language)).toEqual(['fr', 'he'])
  })

  it('groups by topic in the fixed topic order, whatever order the series arrive in', () => {
    const [hebrew] = shelveRecordedSeries([hebrewFestival, hebrewBook], 'he')
    expect(hebrew?.groups.map((group) => group.topic)).toEqual(['books', 'festivals'])
  })

  it('keeps the editor’s order inside a topic', () => {
    const later = series({ id: 4, title: 'דרך ה׳' })
    const [hebrew] = shelveRecordedSeries([later, hebrewBook], 'he')
    expect(hebrew?.groups[0]?.series.map((entry) => entry.id)).toEqual([4, 1])
  })

  it('leaves out a language with no series', () => {
    expect(shelveRecordedSeries([hebrewBook], 'fr').map((shelf) => shelf.language)).toEqual(['he'])
  })
})

describe('the total length of a series', () => {
  it('adds up the known lengths and ignores unknown ones', () => {
    expect(totalKnownSeconds([600, null, 1200, undefined])).toBe(1800)
  })

  it('is unknown when no lesson has a length', () => {
    expect(totalKnownSeconds([null, undefined])).toBeNull()
  })
})

describe('the player clock', () => {
  it('shows minutes and seconds under an hour', () => {
    expect(formatClock(245)).toBe('4:05')
    expect(formatClock(3490)).toBe('58:10')
  })

  it('shows hours with padded minutes past an hour', () => {
    expect(formatClock(3725)).toBe('1:02:05')
  })

  it('never shows a negative or fractional time', () => {
    expect(formatClock(-3)).toBe('0:00')
    expect(formatClock(61.9)).toBe('1:01')
  })
})

describe('the rounded length of a series', () => {
  it('reads in hours once it passes one', () => {
    expect(roundedLength(5400 * 3)).toEqual({ hours: 5 })
  })

  it('reads in minutes below an hour, never zero', () => {
    expect(roundedLength(1500)).toEqual({ minutes: 25 })
    expect(roundedLength(10)).toEqual({ minutes: 1 })
  })
})

describe('describing a series', () => {
  const labels = {
    lessonCount: (count: number) => `${count} lessons`,
    hours: (count: number) => `${count} hours`,
    minutes: (count: number) => `${count} minutes`,
  }

  it('gives the lesson count and the rounded length', () => {
    expect(describeSeries({ lessonCount: 12, totalSeconds: 9 * 3600 }, labels)).toBe('12 lessons · 9 hours')
  })

  it('gives only the count when no length is known', () => {
    expect(describeSeries({ lessonCount: 3, totalSeconds: null }, labels)).toBe('3 lessons')
  })
})
