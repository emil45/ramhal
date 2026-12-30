import { describe, expect, it } from 'vitest'

import { withHebrewPictures } from '@/lib/content/newsPictures'

const HEBREW = [{ id: 1, artwork: 7, image: null, mobileImage: null }]

describe('the pictures of the news in a language other than Hebrew', () => {
  it('are the Hebrew ones until that language has its own', () => {
    expect(withHebrewPictures([{ id: 1, title: 'A lesson', artwork: null, image: null }], HEBREW)).toEqual([
      { id: 1, title: 'A lesson', artwork: 7, image: null, mobileImage: null },
    ])
  })

  it('are never mixed: a French poster is not hidden behind the Hebrew photograph', () => {
    const french = { id: 1, artwork: null, image: 8, mobileImage: null }
    expect(withHebrewPictures([french], HEBREW)).toEqual([french])
  })

  it('do not bring the Hebrew phone poster beside the poster of another language', () => {
    const french = { id: 1, artwork: null, image: 8, mobileImage: null }
    expect(withHebrewPictures([french], [{ id: 1, image: 5, mobileImage: 6 }])).toEqual([french])
  })

  it('stay missing when Hebrew has none either', () => {
    const english = { id: 2, artwork: null, image: null }
    expect(withHebrewPictures([english], HEBREW)).toEqual([english])
  })
})
