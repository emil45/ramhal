import { describe, expect, it } from 'vitest'

import { bookCoverUrl, readBookCovers } from '@/lib/admin/bookCovers'

const picture = (name: string) => ({ url: `/${name}.webp`, sizes: { thumbnail: { url: `/${name}-small.webp` } } })

describe('bookCoverUrl', () => {
  it('prefers the cover, in the asked size', () => {
    expect(bookCoverUrl({ cover: picture('cover'), gallery: [{ image: picture('inside') }] }, 'thumbnail')).toBe('/cover-small.webp')
  })

  it('falls back to the first gallery picture that has a file', () => {
    expect(bookCoverUrl({ cover: null, gallery: [{ image: null }, { image: picture('inside') }] }, 'thumbnail')).toBe('/inside-small.webp')
  })

  it('is empty for a book with no picture', () => {
    expect(bookCoverUrl({}, 'thumbnail')).toBeNull()
  })
})

describe('readBookCovers', () => {
  it('keeps only the books that have a picture', () => {
    const covers = readBookCovers({ docs: [{ id: 1, cover: picture('one') }, { id: 2 }] })
    expect([...covers]).toEqual([[1, '/one-small.webp']])
  })

  it('reads an unexpected answer as no covers', () => {
    expect(readBookCovers(null).size).toBe(0)
  })
})
