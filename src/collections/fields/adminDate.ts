import type { DateField } from 'payload'

/** Settings for a date without an hour: day first in the form, and no meaningless "12:00" in the list. */
export const DAY_ONLY_DATE_ADMIN = {
  date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' },
  components: { Cell: '/components/admin/DateCell#DateCell' },
} satisfies DateField['admin']
