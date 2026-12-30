import { isInLanguage } from '@/lib/books/bookLanguages'

// Same quote/gershayim variance as scripts/scrape/reconcile.mjs's
// normalizeTitle — "רמח״ל" (gershayim), "רמח"ל" (ASCII quote), and "רמחל"
// (quote dropped) must all match, as must the curly quotes a phone keyboard
// types by itself. Niqqud is stripped for the same reason
// slugify.ts strips it: never present in a typed title, but defensive.
const NIQQUD_RE = /[֑-ׇ]/g
const QUOTE_RE = /["'׳״‘’“”]/g
const LATIN_ACCENT_RE = /[\u0300-\u036f]/g
const WORD_SEPARATOR_RE = /[^\p{L}\p{N}]+/u

const MAQAF_RE = /־/g
const VAV_YOD_RE = /[וי]/g

// One wrong letter in a two- or three-letter word turns it into a different
// word (אור, דור, סוד), so short words get no allowance.
const ONE_MISTAKE_MIN_LENGTH = 4
const TWO_MISTAKES_MIN_LENGTH = 8

/** Case-folded, quote/niqqud/accent-stripped form used for the client-side title
 * search — the catalogue is small enough that client-side filtering needs
 * no search infrastructure or Hebrew full-text configuration. */
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(LATIN_ACCENT_RE, '')
    .replace(MAQAF_RE, ' ')
    .replace(NIQQUD_RE, '')
    .replace(QUOTE_RE, '')
    .toLowerCase()
    .trim()
}

function splitWords(normalizedText: string): string[] {
  return normalizedText.split(WORD_SEPARATOR_RE).filter(Boolean)
}

function allowedMistakes(word: string): number {
  if (word.length >= TWO_MISTAKES_MIN_LENGTH) return 2
  return word.length >= ONE_MISTAKE_MIN_LENGTH ? 1 : 0
}

/** The fewest mistakes (a letter missing, added or replaced, or two neighbours
 * swapped) that separate `typed` from the beginning of `word`. Only the
 * beginning, because the visitor may still be typing the word. */
function countMistakes(typed: string, word: string): number {
  let beforePrevious: number[] = []
  let previous = Array.from({ length: word.length + 1 }, (_, index) => index)

  for (let row = 1; row <= typed.length; row++) {
    const current = [row]
    for (let column = 1; column <= word.length; column++) {
      const isSameLetter = typed[row - 1] === word[column - 1]
      let mistakes = Math.min(
        previous[column] + 1,
        current[column - 1] + 1,
        previous[column - 1] + (isSameLetter ? 0 : 1),
      )
      const isSwap =
        row > 1 && column > 1 && typed[row - 1] === word[column - 2] && typed[row - 2] === word[column - 1]
      if (isSwap) mistakes = Math.min(mistakes, beforePrevious[column - 2] + 1)
      current.push(mistakes)
    }
    beforePrevious = previous
    previous = current
  }

  return Math.min(...previous)
}

/** Hebrew spells many words with or without a vav or yod (זהר, זוהר), so that
 * difference is a spelling, not a mistake, even in a short word. */
function isSpellingVariant(typed: string, word: string): boolean {
  return typed.replace(VAV_YOD_RE, '') === word.replace(VAV_YOD_RE, '')
}

function resembles(typed: string, word: string): boolean {
  return isSpellingVariant(typed, word) || countMistakes(typed, word) <= allowedMistakes(typed)
}

type TitleMatcher = (title: string, query: string) => boolean

const containsPhrase: TitleMatcher = (title, query) => title.includes(query)

const containsEveryWord: TitleMatcher = (title, query) => splitWords(query).every((word) => title.includes(word))

const resemblesEveryWord: TitleMatcher = (title, query) => {
  const titleWords = splitWords(title)
  return splitWords(query).every(
    (typed) => title.includes(typed) || titleWords.some((word) => resembles(typed, word)),
  )
}

// Strictest first. A looser matcher is tried only when the stricter ones find
// nothing, so a correctly typed title never brings lookalikes with it.
const TITLE_MATCHERS = [containsPhrase, containsEveryWord, resemblesEveryWord]

function searchByTitle<T extends CatalogueEntry>(entries: T[], query: string): T[] {
  const candidates = entries.map((entry) => ({ entry, title: normalizeForSearch(entry.title) }))

  for (const matches of TITLE_MATCHERS) {
    const found = candidates.filter(({ title }) => matches(title, query))
    if (found.length > 0) return found.map(({ entry }) => entry)
  }
  return []
}

export type CatalogueEntry = {
  bookLanguage: string
  categorySlug: string | null
  title: string
}

export type CatalogueFilter = {
  bookLanguage?: string | null
  categorySlug?: string | null
  query?: string
}

/** Pure filter over an already-fetched catalogue — 128 books is small
 * enough to ship whole and filter on the client (§3c). */
export function filterCatalogue<T extends CatalogueEntry>(entries: T[], filter: CatalogueFilter): T[] {
  const inFilters = entries.filter((entry) => {
    if (filter.categorySlug && entry.categorySlug !== filter.categorySlug) return false
    if (filter.bookLanguage && !isInLanguage(entry.bookLanguage, filter.bookLanguage)) return false
    return true
  })
  const normalizedQuery = normalizeForSearch(filter.query ?? '')

  return normalizedQuery ? searchByTitle(inFilters, normalizedQuery) : inFilters
}
