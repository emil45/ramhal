const YOUTUBE_API = 'https://www.googleapis.com/youtube/v3'

/** The most YouTube returns at once. A stream announced weeks ahead stands below every video uploaded since. */
const NEWEST_VIDEOS = 50

const REQUEST_TIMEOUT_MILLISECONDS = 5_000

/** Where the site's own address for "is there a live stream now" is answered. */
export const LIVE_STREAM_PATH = '/api/live-stream'

export type LiveStream = { videoId: string; title: string }

export type YoutubeChannel = {
  apiKey: string
  /** The identifier that starts with UC, not the channel's name. */
  channelId: string
}

function property(value: unknown, name: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined
}

function items(answer: unknown): unknown[] {
  const list = property(answer, 'items')
  return Array.isArray(list) ? list : []
}

/** The stream that is on the air now, from YouTube's details of the channel's newest videos, or null. */
export function findLiveStream(videosAnswer: unknown): LiveStream | null {
  for (const video of items(videosAnswer)) {
    const videoId = property(video, 'id')
    const snippet = property(video, 'snippet')
    const title = property(snippet, 'title')
    const isLive = property(snippet, 'liveBroadcastContent') === 'live'
    const mayPlayHere = property(property(video, 'status'), 'embeddable') === true
    if (isLive && mayPlayHere && typeof videoId === 'string' && typeof title === 'string') return { videoId, title }
  }
  return null
}

/** What the site's own address answered, as a stream, or null when nothing is live. */
export function readLiveStreamAnswer(answer: unknown): LiveStream | null {
  const stream = property(answer, 'stream')
  const videoId = property(stream, 'videoId')
  const title = property(stream, 'title')
  return typeof videoId === 'string' && typeof title === 'string' ? { videoId, title } : null
}

/** YouTube keeps every channel's public videos in a playlist named after the channel. */
function uploadsPlaylistId(channelId: string): string {
  return channelId.replace(/^UC/, 'UU')
}

async function askYoutube(resource: string, parameters: Record<string, string>, apiKey: string): Promise<unknown> {
  const response = await fetch(`${YOUTUBE_API}/${resource}?${new URLSearchParams(parameters)}`, {
    headers: { 'X-Goog-Api-Key': apiKey },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MILLISECONDS),
  })
  if (!response.ok) throw new Error(`YouTube answered ${response.status} for ${resource}: ${await response.text()}`)
  return response.json()
}

/**
 * Asks YouTube whether the channel is live. YouTube's own search for live videos
 * may be used only 100 times a day; these two questions cost 2 of the 10,000 free
 * units a day, which is enough to ask every minute.
 */
export async function fetchLiveStream({ apiKey, channelId }: YoutubeChannel): Promise<LiveStream | null> {
  const newest = await askYoutube(
    'playlistItems',
    {
      part: 'contentDetails',
      playlistId: uploadsPlaylistId(channelId),
      maxResults: String(NEWEST_VIDEOS),
      fields: 'items/contentDetails/videoId',
    },
    apiKey,
  )
  const videoIds = items(newest)
    .map((item) => property(property(item, 'contentDetails'), 'videoId'))
    .filter((videoId) => typeof videoId === 'string')
  if (videoIds.length === 0) return null

  const videos = await askYoutube(
    'videos',
    {
      part: 'snippet,status',
      id: videoIds.join(','),
      fields: 'items(id,snippet(title,liveBroadcastContent),status/embeddable)',
    },
    apiKey,
  )
  return findLiveStream(videos)
}
