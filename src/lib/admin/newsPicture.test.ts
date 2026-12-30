import { describe, expect, it } from 'vitest'

import { pictureGivenTo, readNewsPicture, storeNewsPicture } from '@/lib/admin/newsPicture'

describe('the picture of a news item', () => {
  it('is the photograph when there is one, as on the homepage, and otherwise the poster', () => {
    expect(readNewsPicture(7, 8)).toEqual({ mediaId: 7, kind: 'photograph' })
    expect(readNewsPicture(null, { id: 8 })).toEqual({ mediaId: 8, kind: 'poster' })
    expect(readNewsPicture(null, undefined)).toBeNull()
  })

  it('is read for each language by itself', () => {
    const news = { artwork: { he: 7 }, image: { fr: 8 } }
    expect(pictureGivenTo('he', news)).toEqual({ mediaId: 7, kind: 'photograph' })
    expect(pictureGivenTo('fr', news)).toEqual({ mediaId: 8, kind: 'poster' })
    expect(pictureGivenTo('en', news)).toBeNull()
  })

  it('is kept in one field only, so what the editor chose is what the homepage shows', () => {
    expect(storeNewsPicture({ mediaId: 7, kind: 'photograph' })).toEqual({ artwork: 7, image: null })
    expect(storeNewsPicture({ mediaId: 7, kind: 'poster' })).toEqual({ artwork: null, image: 7 })
    expect(storeNewsPicture(null)).toEqual({ artwork: null, image: null })
  })
})
