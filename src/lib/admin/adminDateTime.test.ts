import { describe, expect, it } from 'vitest'

import { formatAdminCompactDateTime, formatAdminDate, formatAdminDateTime, isBeforeToday } from '@/lib/admin/adminDateTime'

describe('formatAdminDateTime', () => {
  it('writes the day before the month name and the hour in 24-hour time', () => {
    expect(formatAdminDateTime('2026-10-29T21:06:00.000Z')).toBe('29 באוקטובר 2026 בשעה 23:06')
  })

  it('reads the time in Jerusalem, not in UTC: summer time is three hours ahead', () => {
    expect(formatAdminDateTime('2026-07-01T09:00:00.000Z')).toBe('1 ביולי 2026 בשעה 12:00')
  })
})

describe('formatAdminDate', () => {
  it('drops the time and reads the day in Jerusalem: an evening in UTC can already be the next day', () => {
    expect(formatAdminDate('2026-10-29T22:30:00.000Z')).toBe('30 באוקטובר 2026')
  })
})

describe('formatAdminCompactDateTime', () => {
  it('writes the date in digits, day first, with the hour in Jerusalem time', () => {
    expect(formatAdminCompactDateTime('2026-10-29T21:06:00.000Z')).toBe('29.10.2026, 23:06')
  })
})

describe('isBeforeToday', () => {
  const eveningInJerusalem = new Date('2026-12-30T21:00:00.000Z')

  it('keeps something that took place earlier today', () => {
    expect(isBeforeToday('2026-12-30T07:00:00.000Z', eveningInJerusalem)).toBe(false)
  })

  it('counts yesterday as past, and compares across the turn of the year', () => {
    expect(isBeforeToday('2026-12-29T21:30:00.000Z', eveningInJerusalem)).toBe(true)
    expect(isBeforeToday('2027-01-01T07:00:00.000Z', eveningInJerusalem)).toBe(false)
  })

  it('turns the day over at midnight in Jerusalem, not in UTC', () => {
    expect(isBeforeToday('2026-12-30T21:00:00.000Z', new Date('2026-12-30T22:30:00.000Z'))).toBe(true)
  })
})
