import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

import type { RichTextContent } from '@/lib/content/richText'

/** About what a messaging app or a search result shows before it cuts the text itself. */
const EXCERPT_LENGTH = 200

/** The opening of a rich text as one plain line, cut between words; null when nothing is written. */
export function excerpt(content: RichTextContent | null | undefined): string | null {
  if (!content) return null
  const text = convertLexicalToPlaintext({ data: content }).replace(/\s+/g, ' ').trim()
  if (text.length <= EXCERPT_LENGTH) return text || null

  const cut = text.slice(0, EXCERPT_LENGTH)
  const lastSpace = cut.lastIndexOf(' ')
  return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}…`
}
