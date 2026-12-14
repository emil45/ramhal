import { describe, expect, it } from 'vitest'

import { formatAdminCompactDateTime, formatAdminDate, formatAdminDateTime } from '@/lib/admin/adminDateTime'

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
