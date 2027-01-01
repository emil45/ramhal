import { describe, expect, it } from 'vitest'

import { bookData } from '@/lib/books/bookData'

const book = {
  description: 'ספר המוסר של הרמח״ל',
  imageUrl: 'https://media.example/cover.webp',
  name: 'מסילת ישרים',
  priceInShekels: 50,
  publisher: 'מכון רמח״ל',
  url: 'https://www.ramhal.com/book',
}

describe('bookData', () => {
  it('offers a book that can be ordered at its shekel price', () => {
    expect(bookData(book)).toMatchObject({
      '@type': ['Product', 'Book'],
      offers: { price: 50, priceCurrency: 'ILS', availability: 'https://schema.org/InStock' },
    })
  })

  it('is not a product where the book cannot be ordered', () => {
    const data = bookData({ ...book, priceInShekels: null })
    expect(data['@type']).toBe('Book')
    expect(data).not.toHaveProperty('offers')
  })

  it('leaves out what is not known', () => {
    const data = bookData({ ...book, imageUrl: null, isbn: '', publisher: null })
    expect(data).not.toHaveProperty('image')
    expect(data).not.toHaveProperty('isbn')
    expect(data).not.toHaveProperty('publisher')
  })
})
