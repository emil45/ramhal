import { describe, expect, it } from 'vitest'

import { selectNewsPosters } from '@/lib/content/newsPosters'

import type { NewsItem } from '@/lib/content/homeStream'
import type { Media } from '@/payload-types'

const poster: Media = {
  id: 1,
  url: '/media/poster.jpg',
  width: 1600,
  height: 900,
  updatedAt: '2026-11-29T10:00:00.000Z',
  createdAt: '2026-11-29T10:00:00.000Z',
}

function item(id: string, image: Media | null): NewsItem {
  return {
    id,
    kind: 'announcement',
    title: `Item ${id}`,
    body: null,
    image,
    mobileImage: null,
    link: null,
    date: '2026-11-29T10:00:00.000Z',
    location: null,
  }
}

describe('selectNewsPosters', () => {
  it('keeps every poster in stream order', () => {
    expect(selectNewsPosters([item('1', poster), item('2', poster), item('3', poster)]).map(({ id }) => id)).toEqual([
      '1',
      '2',
      '3',
    ])
  })

  it('leaves out every item without a poster', () => {
    const result = selectNewsPosters([item('1', null), item('2', poster), item('3', null), item('4', poster)])

    expect(result.map(({ id }) => id)).toEqual(['2', '4'])
  })

  it('shows nothing when no item has a poster', () => {
    expect(selectNewsPosters([item('1', null), item('2', null)])).toEqual([])
  })
})
