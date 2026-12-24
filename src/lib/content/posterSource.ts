import type { Media } from '@/payload-types'

export type PosterSource = { src: string; width: number; height: number }

/** The file to show for a poster: its 1600px rendition, or the original upload
 * when that is smaller and so has none. */
export function posterSource(media: Media | null): PosterSource | null {
  const full = media?.sizes?.full
  if (full?.url && full.width && full.height) return { src: full.url, width: full.width, height: full.height }
  if (media?.url && media.width && media.height) return { src: media.url, width: media.width, height: media.height }
  return null
}
