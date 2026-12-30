import { useEffect, useState } from 'react'

import { ADMIN_SEARCH_SECTIONS, adminSearchUrl, readSearchResults, SHORTEST_SEARCH } from '../../../lib/admin/adminSearch.ts'

import type { AdminSearchResult } from '../../../lib/admin/adminSearch.ts'

// Long enough to skip the letters of a word still being typed.
const TYPING_PAUSE_MS = 250

type FoundSection = { slug: string; label: string; results: AdminSearchResult[] }

async function searchEverySection(text: string, signal: AbortSignal): Promise<FoundSection[]> {
  const sections = await Promise.all(
    ADMIN_SEARCH_SECTIONS.map(async (section) => {
      const response = await fetch(adminSearchUrl(section, text), { credentials: 'include', signal })
      return { slug: section.slug, label: section.label, results: response.ok ? readSearchResults(section, await response.json()) : [] }
    }),
  )
  return sections.filter(({ results }) => results.length > 0)
}

/** Searches while the editor types. The results always belong to the text in the box, never to an earlier one. */
export function useAdminSearch(typedText: string): { sections: FoundSection[]; isSearching: boolean } {
  const text = typedText.trim()
  const [found, setFound] = useState<{ text: string; sections: FoundSection[] }>({ text: '', sections: [] })

  useEffect(() => {
    if (text.length < SHORTEST_SEARCH) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchEverySection(text, controller.signal)
        .then((sections) => setFound({ text, sections }))
        .catch((error) => {
          if (error.name !== 'AbortError') throw error
        })
    }, TYPING_PAUSE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text])

  const isCurrent = found.text === text
  return { sections: isCurrent ? found.sections : [], isSearching: !isCurrent }
}
