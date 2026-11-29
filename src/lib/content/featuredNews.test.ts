import { describe, expect, it } from 'vitest'

import { splitFeaturedNews } from '@/lib/content/featuredNews'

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

describe('splitFeaturedNews', () => {
  it('leads with the first item that has a poster and keeps the rest in order', () => {
    const result = splitFeaturedNews([item('1', null), item('2', poster), item('3', poster), item('4', null)])

    expect(result.featured?.id).toBe('2')
    expect(result.rest.map(({ id }) => id)).toEqual(['1', '3', '4'])
  })

  it('features nothing when no item has a poster', () => {
    const news = [item('1', null), item('2', null)]

    expect(splitFeaturedNews(news)).toEqual({ featured: null, rest: news })
  })

  it('returns nothing for an empty stream', () => {
    expect(splitFeaturedNews([])).toEqual({ featured: null, rest: [] })
  })
})
