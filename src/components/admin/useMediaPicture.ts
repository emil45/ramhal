import { useEffect, useState } from 'react'

import { groupById } from '../../lib/admin/groupById.ts'
import { mediaUrl, readDocumentsById } from '../../lib/admin/readDocument.ts'

const loadMedia = groupById(async (ids) => {
  const query = new URLSearchParams({ 'where[id][in]': ids.join(','), depth: '0', limit: '0' })
  const response = await fetch(`/api/media?${query}`, { credentials: 'include' })
  return response.ok ? readDocumentsById(await response.json()) : new Map()
})

/**
 * The address of a picture known only by its id. A form holds no more than that, and the list view queries at
 * depth 0 (Payload hardcodes this for list performance), so a row holds the
 * media document's id, never the populated document: this fetches the picture
 * itself, together with those of the other rows. The Postgres adapter's ids are numbers.
 */
export function useMediaPicture(mediaId: unknown, size: 'thumbnail' | 'card'): string | null {
  const id = typeof mediaId === 'string' || typeof mediaId === 'number' ? Number(mediaId) : null
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (id === null) return

    let isCurrent = true
    void loadMedia(id).then((media) => {
      if (isCurrent && media) setUrl(mediaUrl(media, size))
    })

    return () => {
      isCurrent = false
    }
  }, [id, size])

  return url
}
