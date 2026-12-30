'use client'

import { useUploadHandlers } from '@payloadcms/ui'

import { isRecord } from '../../lib/admin/readDocument.ts'

/** Adds a picture to the library and resolves to its id, or to null when it was refused. */
export type UploadPicture = (file: File, description: string) => Promise<number | null>

/**
 * Uploads a picture without Payload's drawer, which asks for a file, a
 * description and a save of its own. The deployed site stores files straight in
 * the bucket: there the storage plugin registers a handler that sends the file,
 * and the server is given only its particulars, exactly as Payload's own form does.
 */
export function useMediaUpload(): UploadPicture {
  const { getUploadHandler } = useUploadHandlers()

  return async (file, description) => {
    const body = new FormData()
    body.set('_payload', JSON.stringify({ alt: description }))

    const sendToStorage = getUploadHandler({ collectionSlug: 'media' })
    if (sendToStorage) {
      let filename = file.name
      const clientUploadContext = await sendToStorage({
        file,
        updateFilename: (value) => {
          filename = value
        },
      })
      body.set('file', JSON.stringify({ clientUploadContext, collectionSlug: 'media', filename, mimeType: file.type, size: file.size }))
    } else {
      body.set('file', file)
    }

    const response = await fetch('/api/media?locale=he&depth=0', { method: 'POST', credentials: 'include', body })
    if (!response.ok) return null
    const answer: unknown = await response.json()
    const media = isRecord(answer) ? answer.doc : null
    return isRecord(media) && typeof media.id === 'number' ? media.id : null
  }
}
