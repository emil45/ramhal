import { isRecord, mediaUrl, readRecords } from './readDocument.ts'

/** The picture that stands for a book: its cover, or else the first picture of its gallery that has a file. */
export function bookCoverUrl(book: Record<string, unknown>, size: 'thumbnail' | 'card'): string | null {
  const galleryUrls = readRecords(book.gallery).map((row) => mediaUrl(row.image, size))
  return mediaUrl(book.cover, size) ?? galleryUrls.find((url) => url !== null) ?? null
}

/** Reads the REST answer for several books (`depth=1`) into each book's picture. Books without one are left out. */
export function readBookCovers(answer: unknown): Map<number, string> {
  const covers = new Map<number, string>()
  for (const book of isRecord(answer) ? readRecords(answer.docs) : []) {
    const url = bookCoverUrl(book, 'thumbnail')
    if (typeof book.id === 'number' && url) covers.set(book.id, url)
  }
  return covers
}
