import { findBookColor } from '@/lib/books/bookColors'

import type { CartBook, CartBookColor } from '@/lib/shop/cartBooksData'
import type { CartItem, CartItemKey } from '@/lib/shop/cartItems'

export type CartLine = CartItem & {
  book: CartBook
  /** Null for a book sold in one colour, and for a colour the book no longer offers. */
  color: CartBookColor | null
}

/** The cart with each item's book beside it. `missing` are the items whose book no longer exists. */
export function toCartLines(items: CartItem[], books: CartBook[]): { lines: CartLine[]; missing: CartItemKey[] } {
  const booksById = new Map(books.map((book) => [book.id, book]))
  const lines: CartLine[] = []
  const missing: CartItemKey[] = []
  for (const item of items) {
    const book = booksById.get(item.bookId)
    if (book) lines.push({ ...item, book, color: findBookColor(book.colors, item.colorId) })
    else missing.push({ bookId: item.bookId, colorId: item.colorId })
  }
  return { lines, missing }
}
