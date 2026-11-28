import { LOCALE_CONFIG } from '@/lib/locale/locale'

import type { Locale } from '@/lib/locale/locale'

/** The institute's own clock: a date near midnight belongs to Jerusalem's day, not the server's. */
const INSTITUTE_TIME_ZONE = 'Asia/Jerusalem'

/** A Hebrew year is written without its thousands: 5787 is תשפ״ז. */
const THOUSAND = 1000

const GERESH = '׳'
const GERSHAYIM = '״'

const HUNDREDS: ReadonlyArray<[number, string]> = [
  [400, 'ת'],
  [300, 'ש'],
  [200, 'ר'],
  [100, 'ק'],
]
const TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ']
const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']

/**
 * Writes a number from 1 to 999 in Hebrew letters, as a sefer or a calendar
 * would: 18 is י״ח, 787 is תשפ״ז. Fifteen and sixteen are written ט״ו and ט״ז
 * because יה and יו spell divine names.
 */
export function hebrewNumeral(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value >= THOUSAND) {
    throw new RangeError(`A Hebrew numeral needs a whole number from 1 to 999, got ${value}`)
  }
  let remaining = value
  let letters = ''
  for (const [amount, letter] of HUNDREDS) {
    while (remaining >= amount) {
      letters += letter
      remaining -= amount
    }
  }
  if (remaining === 15 || remaining === 16) {
    letters += `ט${ONES[remaining - 9]}`
  } else {
    letters += TENS[Math.floor(remaining / 10)] + ONES[remaining % 10]
  }
  return letters.length === 1
    ? `${letters}${GERESH}`
    : `${letters.slice(0, -1)}${GERSHAYIM}${letters.slice(-1)}`
}

/**
 * Today's date in the Hebrew calendar, in the visitor's language: י״ח בכסלו תשפ״ז
 * on the Hebrew site, 18 Kislev 5787 on the English and French ones. The day
 * turns at midnight, as on a printed calendar, not at nightfall.
 */
export function formatHebrewDate(date: Date, locale: Locale): string {
  const parts = new Intl.DateTimeFormat(`${LOCALE_CONFIG[locale].intlTag}-u-ca-hebrew`, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: INSTITUTE_TIME_ZONE,
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((entry) => entry.type === type)?.value ?? ''
  const day = Number(part('day'))
  const year = Number(part('year'))
  const month = part('month')

  if (locale === 'he') return `${hebrewNumeral(day)} ב${month} ${hebrewNumeral(year % THOUSAND)}`
  return `${day} ${month} ${year}`
}
