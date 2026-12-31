import { describe, expect, it } from 'vitest'

import { formatLessonDays } from '@/lib/content/lessonDays'

describe('formatLessonDays', () => {
  it('names a single day', () => {
    expect(formatLessonDays(['tuesday'], 'he')).toBe('יום ג׳')
    expect(formatLessonDays(['tuesday'], 'en')).toBe('Tuesday')
    expect(formatLessonDays(['tuesday'], 'fr')).toBe('mardi')
  })

  it('joins three or more neighbouring days into a range', () => {
    expect(formatLessonDays(['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'], 'he')).toBe('ימים א׳–ה׳')
  })

  it('lists days that are apart, and two neighbours, one by one', () => {
    expect(formatLessonDays(['sunday', 'tuesday', 'thursday'], 'he')).toBe('ימים א׳, ג׳, ה׳')
    expect(formatLessonDays(['monday', 'tuesday'], 'en')).toBe('Monday, Tuesday')
  })

  it('puts the days in the order of the week, however they were ticked', () => {
    expect(formatLessonDays(['shabbat', 'thursday', 'tuesday', 'wednesday'], 'he')).toBe('ימים ג׳–ה׳, שבת')
  })

  it('does not put the word day before שבת', () => {
    expect(formatLessonDays(['shabbat'], 'he')).toBe('שבת')
  })

  it('says every day when all seven are chosen', () => {
    expect(formatLessonDays(['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'shabbat'], 'he')).toBe('כל יום')
  })

  it('is empty when no day is chosen', () => {
    expect(formatLessonDays([], 'he')).toBe('')
  })
})
