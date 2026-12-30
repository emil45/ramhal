import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getCatalogueBookBySlug, getCatalogueBooks, getRelatedBooks } from '@/lib/books/booksData'
import { LOCALES } from '@/lib/locale/locale'
import { cleanUpTestRun, createTestBook, startTestRun } from '@/test/checkoutFixtures'

import type { Book } from '@/payload-types'

const run = startTestRun()
let available: Book
let soldOut: Book

beforeAll(async () => {
  available = await createTestBook(run, { title: `ספר במלאי ${run.id}` })
  soldOut = await createTestBook(run, { title: `ספר שאזל ${run.id}`, inStock: false })
})

afterAll(async () => {
  await cleanUpTestRun(run, [available, soldOut])
})

describe('a book marked out of stock', () => {
  it('is left out of the catalogue in every language', async () => {
    for (const locale of LOCALES) {
      const ids = (await getCatalogueBooks(locale)).map((book) => book.id)
      expect(ids).toContain(available.id)
      expect(ids).not.toContain(soldOut.id)
    }
  })

  it('is not suggested on another book’s page', async () => {
    const related = await getRelatedBooks('he', available)
    expect(related.map((book) => book.id)).not.toContain(soldOut.id)
  })

  it('still opens at its own address', async () => {
    expect(await getCatalogueBookBySlug('he', soldOut.urlSlug)).toMatchObject({ id: soldOut.id, inStock: false })
  })
})
