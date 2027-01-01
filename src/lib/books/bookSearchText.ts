type BookSearchText = {
  title: string
  /** The opening of the book's own description, when it has one in this language. */
  description: string | null
  subtitle?: string | null
  /** Short facts such as "Publisher: Machon Ramhal". */
  facts: string[]
  /** What the institute is; the same on every page, so never enough by itself. */
  tagline: string
}

/**
 * What a search result says under a book's name. A book nobody has described in
 * this language is introduced by its own facts: with the same text under every
 * book, a search engine ignores the text and a reader cannot tell them apart.
 */
export function bookSearchText({ title, description, subtitle, facts, tagline }: BookSearchText): string {
  if (description) return description
  // `filter(Boolean)`, because a subtitle an editor cleared is saved as an empty text.
  return `${[title, subtitle, ...facts].filter(Boolean).join(' · ')}. ${tagline}`
}
