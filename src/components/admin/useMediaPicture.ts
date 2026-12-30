import { useEffect, useState } from 'react'

import { mediaUrl } from '../../lib/admin/readDocument.ts'

/**
 * The address of a picture known only by its id. A form holds no more than that, and the list view queries at
 * depth 0 (Payload hardcodes this for list performance), so a row holds the
 * media document's id, never the populated document: this fetches the picture
 * itself. The Postgres adapter's ids are numbers.
 */
export function useMediaPicture(mediaId: unknown, size: 'thumbnail' | 'card'): string | null {
  const id = typeof mediaId === 'string' || typeof mediaId === 'number' ? mediaId : null
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (id === null) return

    const controller = new AbortController()
    fetch(`/api/media/${id}`, { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((media: unknown) => {
        if (media) setUrl(mediaUrl(media, size))
      })
      .catch((error) => {
        if (error.name !== 'AbortError') throw error
      })

    return () => controller.abort()
  }, [id, size])

  return url
}
