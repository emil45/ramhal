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
  it('leads with the first poster and follows it with the other posters in order', () => {
    const result = splitFeaturedNews([item('1', poster), item('2', poster), item('3', poster)])

    expect(result.featured?.id).toBe('1')
    expect(result.rest.map(({ id }) => id)).toEqual(['2', '3'])
  })

  it('leaves out every item without a poster', () => {
    const result = splitFeaturedNews([item('1', null), item('2', poster), item('3', null), item('4', poster)])

    expect(result.featured?.id).toBe('2')
    expect(result.rest.map(({ id }) => id)).toEqual(['4'])
  })

  it('shows nothing when no item has a poster', () => {
    expect(splitFeaturedNews([item('1', null), item('2', null)])).toEqual({ featured: null, rest: [] })
  })

  it('returns nothing for an empty stream', () => {
    expect(splitFeaturedNews([])).toEqual({ featured: null, rest: [] })
  })
})
