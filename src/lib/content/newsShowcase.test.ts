import { describe, expect, it } from 'vitest'

import { selectNewsShowcase } from '@/lib/content/newsShowcase'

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

function item(id: string, image: Media | null, artwork: Media | null = null): NewsItem {
  return {
    id,
    kind: 'announcement',
    title: `Item ${id}`,
    body: null,
    artwork,
    image,
    mobileImage: null,
    link: null,
    date: '2026-11-29T10:00:00.000Z',
    days: null,
    time: null,
    location: null,
    phone: null,
  }
}

describe('selectNewsShowcase', () => {
  it('keeps every item with a poster in stream order', () => {
    expect(selectNewsShowcase([item('1', poster), item('2', poster), item('3', poster)]).map(({ id }) => id)).toEqual([
      '1',
      '2',
      '3',
    ])
  })

  it('keeps an item that has artwork and no poster', () => {
    expect(selectNewsShowcase([item('1', null, poster), item('2', null)]).map(({ id }) => id)).toEqual(['1'])
  })

  it('leaves out every item without a picture', () => {
    const result = selectNewsShowcase([item('1', null), item('2', poster), item('3', null), item('4', poster)])

    expect(result.map(({ id }) => id)).toEqual(['2', '4'])
  })

  it('shows nothing when no item has a picture', () => {
    expect(selectNewsShowcase([item('1', null), item('2', null)])).toEqual([])
  })
})
