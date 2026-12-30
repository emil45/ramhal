/**
 * The languages a book can be written in, with the Hebrew label the admin
 * shows. Shared by the Books collection's select and the book summary, so the
 * two can never name a language differently.
 */
export const BOOK_LANGUAGES = [
  { label: 'עברית', value: 'he' },
  { label: 'Français', value: 'fr' },
  { label: 'English', value: 'en' },
  { label: 'עברית/צרפתית', value: 'he-fr' },
  { label: 'ארמית/צרפתית', value: 'aramaic-fr' },
  // A Latin-script title with no shelf category is genuinely ambiguous
  // between French and English — script detection cannot tell them apart.
  // Guessing "English" here once corrupted the French catalogue. This value
  // preserves that uncertainty.
  { label: 'לא ידוע (דורש בדיקה)', value: 'unknown' },
] as const

type BookLanguage = (typeof BOOK_LANGUAGES)[number]['value']

/** The bilingual editions, each with the site languages whose readers it serves. */
const LANGUAGES_IN_BILINGUAL_EDITION: Partial<Record<BookLanguage, readonly string[]>> = {
  'he-fr': ['he', 'fr'],
  'aramaic-fr': ['fr'],
}

/**
 * Whether a book belongs under a choice of book language. A bilingual edition
 * belongs under each of its languages as well as under its own name, so a
 * Hebrew and French book is on the shelf of both the Hebrew and French shops.
 */
export function isInLanguage(bookLanguage: string, language: string): boolean {
  if (bookLanguage === language) return true
  const edition = BOOK_LANGUAGES.find((option) => option.value === bookLanguage)
  return edition ? (LANGUAGES_IN_BILINGUAL_EDITION[edition.value] ?? []).includes(language) : false
}
