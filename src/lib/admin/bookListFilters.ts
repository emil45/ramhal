import { adminListFilterHref } from './adminListFilters.ts'

const BOOKS_LIST_PATH = '/admin/collections/books'

type ListFilter = { label: string; href: string }

/**
 * `needsReview` is true on nearly every imported row, so it is noise as a
 * default column — this is where it actually lives instead: a one-click
 * filtered view, the same mechanism
 * already proven on Orders (src/lib/admin/orderListFilters.ts).
 */
export const BOOK_LIST_FILTERS: ListFilter[] = [
  { label: 'כל הספרים', href: BOOKS_LIST_PATH },
  { label: 'אזל מהמלאי', href: adminListFilterHref(BOOKS_LIST_PATH, [['inStock', 'equals', 'false']]) },
  { label: 'מסומן כחדש', href: adminListFilterHref(BOOKS_LIST_PATH, [['markedNew', 'equals', 'true']]) },
  { label: 'בדף הבית', href: adminListFilterHref(BOOKS_LIST_PATH, [['featuredOnHomepage', 'equals', 'true']]) },
  { label: 'דורש בדיקה', href: adminListFilterHref(BOOKS_LIST_PATH, [['needsReview', 'equals', 'true']]) },
  { label: 'חסרה עטיפה', href: adminListFilterHref(BOOKS_LIST_PATH, [['cover', 'exists', 'false']]) },
  { label: 'חסר תיאור', href: adminListFilterHref(BOOKS_LIST_PATH, [['description', 'exists', 'false']]) },
]
