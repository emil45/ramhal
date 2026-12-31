import { isSameCartLine } from '@/lib/books/bookColors'

/** What a cart holds: which books, in which colour, and how many. Titles and prices are never part of it. */
export type CartItem = {
  bookId: number
  colorId: string | null
  quantity: number
}

export type CartItemKey = Pick<CartItem, 'bookId' | 'colorId'>

export const MAX_COPIES_PER_LINE = 999

/** The nearest number of copies a line can have to what was typed, which is not a number while the field is empty. */
export function clampCopies(typed: number): number {
  return Number.isNaN(typed) ? 1 : Math.min(Math.max(1, Math.trunc(typed)), MAX_COPIES_PER_LINE)
}

/** Browsers refuse a cookie over 4 KB, and this many lines, each in a colour of its own, still fit. */
export const MAX_CART_LINES = 90

function isLine(key: CartItemKey) {
  return (item: CartItem): boolean => isSameCartLine(item, key)
}

/** Adds copies to the line the cart already has for this book in this colour, or a new line. Null when the cart is full. */
export function addCartItem(items: CartItem[], added: CartItem): CartItem[] | null {
  if (!items.some(isLine(added))) return items.length < MAX_CART_LINES ? [...items, added] : null
  return items.map((item) =>
    isLine(added)(item) ? { ...item, quantity: Math.min(item.quantity + added.quantity, MAX_COPIES_PER_LINE) } : item,
  )
}

/** Sets how many copies a line has; none removes it. A line the cart does not have stays absent. */
export function setCartItemQuantity(items: CartItem[], { quantity, ...key }: CartItem): CartItem[] {
  if (quantity === 0) return items.filter((item) => !isLine(key)(item))
  return items.map((item) => (isLine(key)(item) ? { ...item, quantity } : item))
}

/** Total copies, which is the number on the header's cart. */
export function countCopies(items: CartItem[]): number {
  return items.reduce((sum, { quantity }) => sum + quantity, 0)
}
