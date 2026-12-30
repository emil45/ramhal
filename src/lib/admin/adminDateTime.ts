import { LOCALE_CONFIG } from '../locale/locale.ts'

// The institute runs on Jerusalem time. The admin list is rendered on the
// server, whose clock zone (UTC on Cloudflare) is not the editor's.
const INSTITUTE_TIME_ZONE = 'Asia/Jerusalem'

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

// ISO order (year first), so two days compare as text.
const COMPARABLE_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: INSTITUTE_TIME_ZONE })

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
