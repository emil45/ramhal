import { afterEach, describe, expect, it, vi } from 'vitest'

import { isLiveStreamRequest, serveLiveStream } from './liveStreamAnswer'

import type { LiveStream } from '../courses/liveStream'

const ADDRESS = 'https://www.ramhal.com/api/live-stream'
const STREAM: LiveStream = { videoId: 'now', title: 'Lesson' }

function setUp(findLiveStream: (() => Promise<LiveStream | null>) | null) {
  const entries = new Map<string, Response>()
  const storedFor = () => [...entries.values()].map((response) => response.headers.get('Cache-Control'))
  const serve = (address = ADDRESS) =>
    serveLiveStream(new Request(address), {
      cache: {
        match: async (key) => entries.get(key)?.clone(),
        put: async (key, response) => void entries.set(key, response),
      },
      findLiveStream,
      waitUntil: () => undefined,
    })
  return { serve, storedFor }
}

afterEach(() => vi.restoreAllMocks())

describe('serveLiveStream', () => {
  it('asks YouTube once and gives every visitor the same answer for a minute', async () => {
    const findLiveStream = vi.fn(async () => STREAM)
    const { serve, storedFor } = setUp(findLiveStream)
    const first = await serve()
    expect(await first.json()).toEqual({ stream: STREAM })
    expect(storedFor()).toEqual(['public, max-age=60'])
    expect(await (await serve(`${ADDRESS}?again=1`)).json()).toEqual({ stream: STREAM })
    expect(findLiveStream).toHaveBeenCalledTimes(1)
  })

  it('says it could not find out when YouTube fails, and waits before asking again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const findLiveStream = vi.fn(async () => Promise.reject(new Error('quota')))
    const { serve, storedFor } = setUp(findLiveStream)
    const answer = await serve()
    expect(answer.status).toBe(503)
    expect(storedFor()).toEqual(['public, max-age=300'])
    expect((await serve()).status).toBe(503)
    expect(findLiveStream).toHaveBeenCalledTimes(1)
  })

  it('never lets a browser keep an answer, fresh or stored', async () => {
    const { serve } = setUp(async () => null)
    expect((await serve()).headers.get('Cache-Control')).toBe('no-store')
    expect((await serve()).headers.get('Cache-Control')).toBe('no-store')
  })

  it('says nothing is live on a deployment without a YouTube key', async () => {
    expect(await (await setUp(null).serve()).json()).toEqual({ stream: null })
  })
})

describe('isLiveStreamRequest', () => {
  it('takes only its own address', () => {
    expect(isLiveStreamRequest(new Request(ADDRESS))).toBe(true)
    expect(isLiveStreamRequest(new Request('https://www.ramhal.com/api/cart'))).toBe(false)
    expect(isLiveStreamRequest(new Request(ADDRESS, { method: 'POST' }))).toBe(false)
  })
})
