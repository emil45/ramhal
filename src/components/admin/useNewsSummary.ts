import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { summariseNews } from '../../lib/admin/newsSummary.ts'

import type { NewsSummary } from '../../lib/admin/newsSummary.ts'

/** Three parts of one form ask for the same item at the same moment; they share one request. */
const requestsUnderway = new Map<string, Promise<unknown>>()

function readEveryLanguage(address: string): Promise<unknown> {
  const underway = requestsUnderway.get(address)
  if (underway) return underway
  const request = fetch(address, { credentials: 'include' })
    .then((response) => (response.ok ? response.json() : null))
    .finally(() => requestsUnderway.delete(address))
  requestsUnderway.set(address, request)
  return request
}

/**
 * The saved announcement or event being edited, in every language: the form
 * itself holds one language only. Saving is publishing, so this is what
 * visitors see now, and it is read again after every save. Null for an item
 * not saved yet.
 */
export function useNewsSummary(): NewsSummary | null {
  const { id, collectionSlug, lastUpdateTime } = useDocumentInfo()
  const [summary, setSummary] = useState<NewsSummary | null>(null)

  useEffect(() => {
    if (id === undefined) return

    let isCurrent = true
    void readEveryLanguage(`/api/${collectionSlug}/${id}?locale=all&depth=0`).then((news) => {
      if (isCurrent && news) setSummary(summariseNews(collectionSlug === 'events' ? 'event' : 'announcement', news, new Date()))
    })

    return () => {
      isCurrent = false
    }
  }, [id, collectionSlug, lastUpdateTime])

  return summary
}
