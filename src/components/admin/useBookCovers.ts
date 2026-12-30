'use client'

import { useEffect, useState } from 'react'

import { readBookCovers } from '../../lib/admin/bookCovers.ts'

/** The pictures of the given books, by book id; empty until they arrive. */
export function useBookCovers(bookIds: number[]): Map<number, string> {
  const [covers, setCovers] = useState<Map<number, string>>(new Map())
  const wanted = [...new Set(bookIds)].join(',')

  useEffect(() => {
    if (!wanted) return

    const controller = new AbortController()
    const query = new URLSearchParams({
      'where[id][in]': wanted,
      'select[cover]': 'true',
      'select[gallery]': 'true',
      depth: '1',
      limit: '0',
    })
    fetch(`/api/books?${query}`, { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((answer: unknown) => setCovers(readBookCovers(answer)))
      .catch((error) => {
        if (error.name !== 'AbortError') throw error
      })

    return () => controller.abort()
  }, [wanted])

  return covers
}
