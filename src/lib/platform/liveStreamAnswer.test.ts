import { afterEach, describe, expect, it, vi } from 'vitest'

import { isLiveStreamRequest, serveLiveStream } from './liveStreamAnswer'

import type { LiveStream } from '../courses/liveStream'

const ADDRESS = 'https://www.ramhal.com/api/live-stream'
const STREAM: LiveStream = { videoId: 'now', title: 'Lesson' }

function setUp(findLiveStream: (() => Promise<LiveStream | null>) | null) {
  const entries = new Map<string, Response>()
  return (address = ADDRESS) =>
    serveLiveStream(new Request(address), {
      cache: {
        match: async (key) => entries.get(key)?.clone(),
        put: async (key, response) => void entries.set(key, response),
      },
      findLiveStream,
      waitUntil: () => undefined,
    })
}

afterEach(() => vi.restoreAllMocks())

describe('serveLiveStream', () => {
  it('asks YouTube once and gives every visitor the same answer for a minute', async () => {
    const findLiveStream = vi.fn(async () => STREAM)
    const serve = setUp(findLiveStream)
    const first = await serve()
    expect(await first.json()).toEqual({ stream: STREAM })
    expect(first.headers.get('Cache-Control')).toBe('public, max-age=60')
    expect(await (await serve(`${ADDRESS}?again=1`)).json()).toEqual({ stream: STREAM })
    expect(findLiveStream).toHaveBeenCalledTimes(1)
  })

  it('says it could not find out when YouTube fails, and waits before asking again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const findLiveStream = vi.fn(async () => Promise.reject(new Error('quota')))
    const serve = setUp(findLiveStream)
    const answer = await serve()
    expect(answer.status).toBe(503)
    expect(answer.headers.get('Cache-Control')).toBe('public, max-age=300')
    expect((await serve()).status).toBe(503)
    expect(findLiveStream).toHaveBeenCalledTimes(1)
  })

  it('says nothing is live on a deployment without a YouTube key', async () => {
    expect(await (await setUp(null)()).json()).toEqual({ stream: null })
  })
})

describe('isLiveStreamRequest', () => {
  it('takes only its own address', () => {
    expect(isLiveStreamRequest(new Request(ADDRESS))).toBe(true)
    expect(isLiveStreamRequest(new Request('https://www.ramhal.com/api/cart'))).toBe(false)
    expect(isLiveStreamRequest(new Request(ADDRESS, { method: 'POST' }))).toBe(false)
  })
})
