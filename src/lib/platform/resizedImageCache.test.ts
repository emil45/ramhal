import { describe, expect, it, vi } from 'vitest'

import { isResizedImageRequest, resizedImageKey, serveResizedImage } from './resizedImageCache'

const HOUR = 3_600_000
const ADDRESS = 'https://www.ramhal.com/_next/image?url=%2Flogo.png&w=640&q=75'

function imageRequest(address = ADDRESS, accept = 'image/webp,*/*'): Request {
  return new Request(address, { headers: { accept } })
}

function setUp(status = 200) {
  const entries = new Map<string, Response>()
  const work: Promise<unknown>[] = []
  let version = 0
  const resize = vi.fn(async () => new Response(`picture ${++version}`, { status, headers: { 'Content-Type': 'image/webp' } }))
  const serve = async (now: number, request = imageRequest()) => {
    const response = await serveResizedImage(request, {
      cache: {
        match: async (key) => entries.get(key)?.clone(),
        put: async (key, stored) => void entries.set(key, stored),
      },
      now,
      resize,
      waitUntil: (promise) => work.push(promise),
    })
    await Promise.all(work)
    return response
  }
  return { resize, serve }
}

describe('serveResizedImage', () => {
  it('resizes a picture once and serves the stored copy after that', async () => {
    const { resize, serve } = setUp()
    expect(await (await serve(0)).text()).toBe('picture 1')
    expect(await (await serve(HOUR / 2)).text()).toBe('picture 1')
    expect(resize).toHaveBeenCalledTimes(1)
  })

  it('tells the browser to keep the picture, first time and from the cache', async () => {
    const { serve } = setUp()
    for (const response of [await serve(0), await serve(1)]) {
      expect(response.headers.get('Cache-Control')).toBe('public, max-age=14400, stale-while-revalidate=86400')
      expect(response.headers.get('Content-Type')).toBe('image/webp')
    }
  })

  it('serves an old copy at once and replaces it for the next visitor', async () => {
    const { serve } = setUp()
    await serve(0)
    expect(await (await serve(2 * HOUR)).text()).toBe('picture 1')
    expect(await (await serve(2 * HOUR + 1)).text()).toBe('picture 2')
  })

  it('never stores a failure', async () => {
    const { resize, serve } = setUp(504)
    const response = await serve(0)
    expect(response.status).toBe(504)
    expect(response.headers.get('Cache-Control')).toBeNull()
    await serve(1)
    expect(resize).toHaveBeenCalledTimes(2)
  })
})

describe('resizedImageKey', () => {
  it('keeps sizes and formats apart', () => {
    const keys = [imageRequest(), imageRequest(ADDRESS.replace('640', '750')), imageRequest(ADDRESS, 'image/png')].map(resizedImageKey)
    expect(new Set(keys).size).toBe(3)
  })

  it('ignores parameters that do not change the picture', () => {
    expect(resizedImageKey(imageRequest(`${ADDRESS}&extra=1`))).toBe(resizedImageKey(imageRequest()))
  })
})

describe('isResizedImageRequest', () => {
  it('matches only resized pictures', () => {
    expect(isResizedImageRequest(imageRequest())).toBe(true)
    expect(isResizedImageRequest(imageRequest('https://www.ramhal.com/logo.png'))).toBe(false)
  })
})
