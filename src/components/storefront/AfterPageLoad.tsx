'use client'

import { useSyncExternalStore } from 'react'

import type { ReactNode } from 'react'

function subscribeToPageLoad(onLoad: () => void): () => void {
  window.addEventListener('load', onLoad)
  return () => window.removeEventListener('load', onLoad)
}

/** Holds back what nobody can see yet until the page itself has arrived. A
 * browser downloads a lazy picture that lies hidden under the visible one just
 * as eagerly, and on a phone's connection the visible one then waits for it. */
export function AfterPageLoad({ children }: { children: ReactNode }) {
  const hasLoaded = useSyncExternalStore(
    subscribeToPageLoad,
    () => document.readyState === 'complete',
    () => false,
  )
  return hasLoaded ? children : null
}
