import type { Media } from '@/payload-types'

/**
 * The picture a messaging app shows beside a shared link. It is the site's
 * ordinary resized picture with one more parameter, which the Worker's entry
 * (worker.mjs) reads to turn it into a landscape JPEG: covers are stored as
 * WebP and stand upright, and WhatsApp neither shows every WebP nor leaves an
 * upright picture uncropped. A server that does not know the parameter answers
 * with the ordinary resized picture.
 */
export const SHARE_PARAMETER = 'share'

export const SHARE_WIDTH = 1200
export const SHARE_HEIGHT = 630

const SHARE_QUALITY = 80
const SOURCE_WIDTH = 1200
const SOURCE_QUALITY = 75

/** The ground the covers' own photographs have, so that the paper added beside a book does not show a seam. */
const SHARE_GROUND = '#f6efe4'

/** `whole` shows all of the picture on a paper ground; `filled` crops it to fill the frame. */
export type ShareFit = 'whole' | 'filled'

type ImageTransform = { width: number; height: number; fit: 'pad' | 'cover'; background: string }

/** The part of Cloudflare's Images binding this uses. */
export type ImagesBinding = {
  input(stream: ReadableStream): {
    transform(transform: ImageTransform): {
      output(options: { format: 'image/jpeg'; quality: number }): Promise<{ response(): Response }>
    }
  }
}

function sharePictureAddress(source: string, fit: ShareFit): string {
  const query = new URLSearchParams({
    url: source,
    w: String(SOURCE_WIDTH),
    q: String(SOURCE_QUALITY),
    [SHARE_PARAMETER]: fit,
  })
  return `/_next/image?${query}`
}

type PictureSource = Pick<Media, 'url' | 'sizes' | 'width' | 'height'>

function sourceOf(media: PictureSource): string | null {
  return media.sizes?.full?.url ?? media.url ?? null
}

/** A book is always shown whole: cropping its cover would cut the title. */
export function bookSharePicture(cover: PictureSource | undefined): string | null {
  const source = cover ? sourceOf(cover) : null
  return source ? sharePictureAddress(source, 'whole') : null
}

/** A landscape photograph fills the frame; an upright one, usually a portrait, would lose its face to the crop. */
export function photographSharePicture(photograph: PictureSource | null): string | null {
  const source = photograph ? sourceOf(photograph) : null
  if (!source) return null
  const isLandscape = (photograph?.width ?? 0) > (photograph?.height ?? 0)
  return sharePictureAddress(source, isLandscape ? 'filled' : 'whole')
}

export function requestedShareFit(request: Request): ShareFit | null {
  const value = new URL(request.url).searchParams.get(SHARE_PARAMETER)
  return value === 'whole' || value === 'filled' ? value : null
}

/** Turns a resized picture into the JPEG a shared link shows. A failure is passed on as it is. */
export async function frameSharePicture(resized: Response, fit: ShareFit, images: ImagesBinding): Promise<Response> {
  if (resized.status !== 200 || !resized.body) return resized
  const framed = await images
    .input(resized.body)
    .transform({
      width: SHARE_WIDTH,
      height: SHARE_HEIGHT,
      fit: fit === 'whole' ? 'pad' : 'cover',
      background: SHARE_GROUND,
    })
    .output({ format: 'image/jpeg', quality: SHARE_QUALITY })
  return framed.response()
}
