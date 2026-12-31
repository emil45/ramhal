import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchLiveStream, findLiveStream, readLiveStreamAnswer } from './liveStream'

function video(id: string, liveBroadcastContent: string, embeddable = true) {
  return { id, snippet: { title: `Lesson ${id}`, liveBroadcastContent }, status: { embeddable } }
}

afterEach(() => vi.unstubAllGlobals())

describe('findLiveStream', () => {
  it('finds the stream on the air among recordings and announced streams', () => {
    const answer = { items: [video('soon', 'upcoming'), video('old', 'none'), video('now', 'live')] }
    expect(findLiveStream(answer)).toEqual({ videoId: 'now', title: 'Lesson now' })
  })

  it('finds nothing when no video is live', () => {
    expect(findLiveStream({ items: [video('soon', 'upcoming'), video('old', 'none')] })).toBeNull()
  })

  it('passes over a stream that YouTube will not play on other sites', () => {
    expect(findLiveStream({ items: [video('now', 'live', false)] })).toBeNull()
  })

  it.each([null, 'text', {}, { items: [null, {}] }])('finds nothing in an unexpected answer: %j', (answer) => {
    expect(findLiveStream(answer)).toBeNull()
  })
})

describe('readLiveStreamAnswer', () => {
  it('reads a stream, and the lack of one', () => {
    expect(readLiveStreamAnswer({ stream: { videoId: 'now', title: 'Lesson' } })).toEqual({ videoId: 'now', title: 'Lesson' })
    expect(readLiveStreamAnswer({ stream: null })).toBeNull()
  })
})

describe('fetchLiveStream', () => {
  const channel = { apiKey: 'secret-key', channelId: 'UCchannel' }

  it("asks about the newest videos in the channel's own playlist, with the key kept out of the address", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ items: [{ contentDetails: { videoId: 'old' } }, { contentDetails: { videoId: 'now' } }] }))
      .mockResolvedValueOnce(Response.json({ items: [video('old', 'none'), video('now', 'live')] }))
    vi.stubGlobal('fetch', fetchMock)

    expect(await fetchLiveStream(channel)).toEqual({ videoId: 'now', title: 'Lesson now' })
    const addresses = fetchMock.mock.calls.map(([address]) => new URL(String(address)))
    expect(addresses[0]?.searchParams.get('playlistId')).toBe('UUchannel')
    expect(addresses[1]?.searchParams.get('id')).toBe('old,now')
    expect(addresses.join()).not.toContain('secret-key')
  })

  it('fails when YouTube refuses, rather than saying nothing is live', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response('quotaExceeded', { status: 403 })))
    await expect(fetchLiveStream(channel)).rejects.toThrow('403')
  })
})
