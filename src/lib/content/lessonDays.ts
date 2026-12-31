import type { Locale } from '@/lib/locale/locale'

/** In the order of the Jewish week, which is also the order they are shown and stored in. */
export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'shabbat'] as const

export type Weekday = (typeof WEEKDAYS)[number]

/** Two neighbouring days read better as a list than as a range. */
const SHORTEST_RANGE = 3

const HEBREW_DAYS: Record<Weekday, string> = {
  sunday: 'א׳',
  monday: 'ב׳',
  tuesday: 'ג׳',
  wednesday: 'ד׳',
  thursday: 'ה׳',
  friday: 'ו׳',
  shabbat: 'שבת',
}

const ENGLISH_DAYS: Record<Weekday, string> = {
  sunday: 'Sunday',
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  shabbat: 'Shabbat',
}

const FRENCH_DAYS: Record<Weekday, string> = {
  sunday: 'dimanche',
  monday: 'lundi',
  tuesday: 'mardi',
  wednesday: 'mercredi',
  thursday: 'jeudi',
  friday: 'vendredi',
  shabbat: 'chabbat',
}

const DAY_NAMES: Record<Locale, Record<Weekday, string>> = { he: HEBREW_DAYS, en: ENGLISH_DAYS, fr: FRENCH_DAYS }

const EVERY_DAY: Record<Locale, string> = { he: 'כל יום', en: 'Every day', fr: 'Tous les jours' }

/** The chosen days as a reader says them: ״יום ג׳״, ״ימים א׳–ה׳״, "Sunday, Tuesday, Thursday". */
export function formatLessonDays(chosenDays: readonly Weekday[], locale: Locale): string {
  const names = DAY_NAMES[locale]
  const days = WEEKDAYS.filter((day) => chosenDays.includes(day))
  if (days.length === WEEKDAYS.length) return EVERY_DAY[locale]

  const text = groupNeighbours(days)
    .flatMap((group) =>
      group.length >= SHORTEST_RANGE ? [`${names[group[0]]}–${names[group[group.length - 1]]}`] : group.map((day) => names[day]),
    )
    .join(', ')

  // A Hebrew letter says nothing without the word "day" before it; שבת is a name by itself.
  if (locale !== 'he' || days.length === 0 || days[0] === 'shabbat') return text
  return days.length === 1 ? `יום ${text}` : `ימים ${text}`
}

function groupNeighbours(days: Weekday[]): Weekday[][] {
  const groups: Weekday[][] = []
  for (const day of days) {
    const lastGroup = groups.at(-1)
    const previousDay = lastGroup?.at(-1)
    if (lastGroup && previousDay && WEEKDAYS.indexOf(day) === WEEKDAYS.indexOf(previousDay) + 1) lastGroup.push(day)
    else groups.push([day])
  }
  return groups
}
