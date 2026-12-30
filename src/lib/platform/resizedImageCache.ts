import { requestedShareFit, SHARE_PARAMETER } from './sharePicture.ts'

const SECONDS_PER_HOUR = 3600
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR

/** How long a stored picture is trusted before it is made again in the background. An editor who crops
 * a picture keeps its address, so a stored copy cannot be trusted forever. */
const FRESH_SECONDS = SECONDS_PER_HOUR
const STORED_SECONDS = 30 * SECONDS_PER_DAY

const BROWSER_CACHE_CONTROL = `public, max-age=${4 * SECONDS_PER_HOUR}, stale-while-revalidate=${SECONDS_PER_DAY}`
const STORED_AT_HEADER = 'x-image-stored-at'
const IMAGE_PATH = '/_next/image'

type ImageCache = {
  match(key: string): Promise<Response | undefined>
  put(key: string, response: Response): Promise<void>
}

type ResizedImageOptions = {
  cache: ImageCache
  now: number
  /** Makes the resized picture; called only when no fresh copy is stored. */
  resize: () => Promise<Response>
  /** Keeps work running after the visitor has been answered. */
  waitUntil: (work: Promise<unknown>) => void
}

export function isResizedImageRequest(request: Request): boolean {
  return request.method === 'GET' && new URL(request.url).pathname === IMAGE_PATH
}

/** One key per picture, size, quality, format and shared-link frame. Other parameters are left out, so that adding one to
 * the address cannot make the same picture be resized again. */
export function resizedImageKey(request: Request): string {
  const url = new URL(request.url)
  const key = new URL(IMAGE_PATH, url.origin)
  for (const name of ['url', 'w', 'q']) key.searchParams.set(name, url.searchParams.get(name) ?? '')
  const shareFit = requestedShareFit(request)
  if (shareFit) key.searchParams.set(SHARE_PARAMETER, shareFit)
  key.searchParams.set('webp', String(request.headers.get('accept')?.includes('image/webp') ?? false))
  return key.href
}

function forStorage(response: Response, now: number): Response {
  const stored = new Response(response.body, response)
  stored.headers.set('Cache-Control', `public, max-age=${STORED_SECONDS}`)
  stored.headers.set(STORED_AT_HEADER, String(now))
  return stored
}

function forVisitor(response: Response): Response {
  const answer = new Response(response.body, response)
  answer.headers.set('Cache-Control', BROWSER_CACHE_CONTROL)
  answer.headers.delete(STORED_AT_HEADER)
  // Browsers subtract Age from max-age, which would make an old stored copy expire on arrival.
  answer.headers.delete('Age')
  answer.headers.delete('Expires')
  return answer
}

/**
 * Answers a request for a resized picture from the cache. The Cloudflare adapter
 * neither stores what it resizes nor tells browsers to keep it (it ignores Next's
 * `minimumCacheTTL`), so without this every view downloads and resizes the original again.
 */
export async function serveResizedImage(
  request: Request,
  { cache, now, resize, waitUntil }: ResizedImageOptions,
): Promise<Response> {
  const key = resizedImageKey(request)

  const stored = await cache.match(key)
  if (stored) {
    const ageSeconds = (now - Number(stored.headers.get(STORED_AT_HEADER))) / 1000
    if (ageSeconds > FRESH_SECONDS) {
      waitUntil(
        resize().then((response) => (response.status === 200 ? cache.put(key, forStorage(response, now)) : undefined)),
      )
    }
    return forVisitor(stored)
  }

  const resized = await resize()
  if (resized.status !== 200) return resized
  waitUntil(cache.put(key, forStorage(resized.clone(), now)))
  return forVisitor(resized)
}
