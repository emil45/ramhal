import { LOCALE_CONFIG } from '../locale/locale.ts'

// The institute runs on Jerusalem time. The admin list is rendered on the
// server, whose clock zone (UTC on Cloudflare) is not the editor's.
export const INSTITUTE_TIME_ZONE = 'Asia/Jerusalem'

const FORMATTER = new Intl.DateTimeFormat(LOCALE_CONFIG.he.intlTag, {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: INSTITUTE_TIME_ZONE,
})

const COMPACT_FORMATTER = new Intl.DateTimeFormat(LOCALE_CONFIG.he.intlTag, {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: INSTITUTE_TIME_ZONE,
})

const DATE_FORMATTER = new Intl.DateTimeFormat(LOCALE_CONFIG.he.intlTag, { dateStyle: 'long', timeZone: INSTITUTE_TIME_ZONE })

const DAY_FORMATTER = new Intl.DateTimeFormat(LOCALE_CONFIG.he.intlTag, { weekday: 'long', day: 'numeric', month: 'long', timeZone: INSTITUTE_TIME_ZONE })

const HOUR_FORMATTER = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: INSTITUTE_TIME_ZONE })

const NOON = 12
const EVENING = 18
const DAWN = 5

// ISO order (year first), so two days compare as text.
const COMPARABLE_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: INSTITUTE_TIME_ZONE })

const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000

/** The calendar day in Jerusalem as a comparable number; only differences between two of them mean anything. */
function startOfDay(date: Date): number {
  return Date.parse(COMPARABLE_DAY_FORMATTER.format(date))
}

/** Whether the timestamp's day is over in Jerusalem; something taking place today is not past yet. */
export function isBeforeToday(isoTimestamp: string, now: Date): boolean {
  return COMPARABLE_DAY_FORMATTER.format(new Date(isoTimestamp)) < COMPARABLE_DAY_FORMATTER.format(now)
}

/** An ISO timestamp as a date alone: "29 באוקטובר 2026". */
export function formatAdminDate(isoTimestamp: string): string {
  return DATE_FORMATTER.format(new Date(isoTimestamp))
}

/** An ISO timestamp as the editor reads a date: "29 באוקטובר 2026 בשעה 23:06", in 24-hour time. */
export function formatAdminDateTime(isoTimestamp: string): string {
  return FORMATTER.format(new Date(isoTimestamp))
}

/** An ISO timestamp short enough for a list column: "29.10.2026, 23:06". */
export function formatAdminCompactDateTime(isoTimestamp: string): string {
  return COMPACT_FORMATTER.format(new Date(isoTimestamp))
}

/** A day as it is said: "יום רביעי, 30 בדצמבר". */
export function formatAdminDay(date: Date): string {
  return DAY_FORMATTER.format(date)
}

/** The greeting for the hour in Jerusalem. */
export function greeting(now: Date): string {
  const hour = Number(HOUR_FORMATTER.format(now))
  if (hour < DAWN || hour >= EVENING) return 'ערב טוב'
  return hour < NOON ? 'בוקר טוב' : 'צהריים טובים'
}

/** How long something has been waiting, in whole days as the calendar counts them: "היום", "אתמול", "לפני 4 ימים". */
export function describeDaysAgo(isoTimestamp: string, now: Date): string {
  const days = Math.round((startOfDay(now) - startOfDay(new Date(isoTimestamp))) / MILLISECONDS_IN_DAY)
  if (days <= 0) return 'היום'
  if (days === 1) return 'אתמול'
  return days === 2 ? 'לפני יומיים' : `לפני ${days} ימים`
}

/** The timestamp of a number of days ago, for asking the database what happened since. */
export function daysBefore(now: Date, days: number): string {
  return new Date(now.getTime() - days * MILLISECONDS_IN_DAY).toISOString()
}
