import { describeDestination, describeOrderStage } from './orderListRow.ts'
import { isRecord, readRecords, readText } from './readDocument.ts'

/** Fewer letters than this match almost everything. */
export const SHORTEST_SEARCH = 2

const RESULTS_PER_SECTION = 5

export type AdminSearchResult = { href: string; title: string; detail: string }

type SearchSection = {
  slug: string
  label: string
  searchedFields: string[]
  describe: (document: Record<string, unknown>) => Pick<AdminSearchResult, 'title' | 'detail'>
}

function describeByTitle(document: Record<string, unknown>) {
  return { title: readText(document.displayTitle) || readText(document.title), detail: '' }
}

/** What the search box looks through, in the order the results are listed. */
export const ADMIN_SEARCH_SECTIONS: SearchSection[] = [
  {
    slug: 'orders',
    label: 'הזמנות',
    searchedFields: ['contactName', 'contactPhone', 'customer.email'],
    describe: (order) => ({
      title: `${readText(order.contactName)} · הזמנה ${order.id}`,
      detail: [describeOrderStage(order), describeDestination(order)].filter(Boolean).join(' · '),
    }),
  },
  { slug: 'books', label: 'ספרים', searchedFields: ['displayTitle'], describe: describeByTitle },
  { slug: 'announcements', label: 'הודעות', searchedFields: ['displayTitle'], describe: describeByTitle },
  { slug: 'events', label: 'אירועים', searchedFields: ['displayTitle'], describe: describeByTitle },
  { slug: 'series', label: 'שיעורים לצפייה', searchedFields: ['displayTitle'], describe: describeByTitle },
  { slug: 'recordings', label: 'הקלטות', searchedFields: ['title'], describe: describeByTitle },
  { slug: 'pages', label: 'עמודים', searchedFields: ['displayTitle'], describe: describeByTitle },
]

/** The REST address that searches one section. A number also finds the order that carries it. */
export function adminSearchUrl({ slug, searchedFields }: SearchSection, text: string): string {
  const query = new URLSearchParams({ depth: '0', limit: String(RESULTS_PER_SECTION) })
  searchedFields.forEach((field, index) => query.set(`where[or][${index}][${field}][like]`, text))
  if (slug === 'orders' && /^\d{1,9}$/.test(text)) query.set(`where[or][${searchedFields.length}][id][equals]`, text)
  return `/api/${slug}?${query}`
}

/** The documents a section's search returned, as links. */
export function readSearchResults({ slug, describe }: SearchSection, response: unknown): AdminSearchResult[] {
  return readRecords(isRecord(response) ? response.docs : null).map((document) => ({
    href: `/admin/collections/${slug}/${document.id}`,
    ...describe(document),
  }))
}
