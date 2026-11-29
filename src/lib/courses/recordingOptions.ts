// The choices an editor has for a recorded series. The values are stored in the
// database; the labels are what the Hebrew-only admin shows.

export const RECORDING_LANGUAGES = [
  { value: 'he', label: 'עברית' },
  { value: 'fr', label: 'צרפתית' },
] as const

export type RecordingLanguage = (typeof RECORDING_LANGUAGES)[number]['value']

// The old archive's own top-level folders, merged where the two languages
// named the same idea differently. The order is the order of the groups on the page.
export const RECORDING_TOPICS = [
  { value: 'books', label: 'עיון בספרים' },
  { value: 'festivals', label: 'חגים ומועדים' },
  { value: 'themes', label: 'נושאים כלליים' },
  { value: 'meditation', label: 'מדיטציה' },
] as const

export type RecordingTopic = (typeof RECORDING_TOPICS)[number]['value']
