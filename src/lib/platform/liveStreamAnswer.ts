import { LIVE_STREAM_PATH } from '../courses/liveStream.ts'

import type { LiveStream } from '../courses/liveStream.ts'

/** One question to YouTube serves every visitor for this long. */
const ANSWER_SECONDS = 60

/** After a failure, such as a used-up daily allowance, YouTube is left alone for longer. */
const FAILURE_SECONDS = 300

type AnswerCache = {
  match(key: string): Promise<Response | undefined>
  put(key: string, response: Response): Promise<void>
}

type LiveStreamAnswerOptions = {
  cache: AnswerCache
  /** Null on a deployment without a YouTube key, where nothing is ever live. */
  findLiveStream: (() => Promise<LiveStream | null>) | null
  /** Keeps work running after the visitor has been answered. */
  waitUntil: (work: Promise<unknown>) => void
}

export function isLiveStreamRequest(request: Request): boolean {
  return request.method === 'GET' && new URL(request.url).pathname === LIVE_STREAM_PATH
}

function answerFor(seconds: number, body: { stream: LiveStream | null } | { error: string }, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': `public, max-age=${seconds}` } })
}

/**
 * The answer as the visitor gets it, never to be kept by the browser. Cloudflare
 * otherwise tells browsers to keep whatever comes from its cache for four hours,
 * and an open page would go on hearing that nothing is live.
 */
function forVisitor(answer: Response): Response {
  return new Response(answer.body, {
    status: answer.status,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' },
  })
}

/**
 * Tells the page whether the institute is live on YouTube. Answered from the
 * Worker's entry, so that every open page can ask again and again without
 * starting the server or waking the database. A failure is not reported as
 * "nothing is live": that would close the window of somebody who is watching.
 */
export async function serveLiveStream(
  request: Request,
  { cache, findLiveStream, waitUntil }: LiveStreamAnswerOptions,
): Promise<Response> {
  if (!findLiveStream) return forVisitor(Response.json({ stream: null }))

  // Without the query, so that adding one to the address cannot make YouTube be asked again.
  const key = new URL(LIVE_STREAM_PATH, request.url).href
  const stored = await cache.match(key)
  if (stored) return forVisitor(stored)

  const answer = await findLiveStream().then(
    (stream) => answerFor(ANSWER_SECONDS, { stream }),
    (error: unknown) => {
      console.error('YouTube could not be asked whether there is a live stream.', error)
      return answerFor(FAILURE_SECONDS, { error: 'unavailable' }, 503)
    },
  )
  waitUntil(cache.put(key, answer.clone()))
  return forVisitor(answer)
}
