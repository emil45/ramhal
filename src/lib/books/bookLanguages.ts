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
