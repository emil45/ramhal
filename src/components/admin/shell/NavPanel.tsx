'use client'

import { useNav } from '@payloadcms/ui'
import { X } from 'lucide-react'

import type { ReactNode } from 'react'

/** The menu itself: always there on a laptop, opened from the tab bar on a phone (admin-shell.css decides which). */
export function NavPanel({ children }: { children: ReactNode }) {
  const { hydrated, navOpen, setNavOpen } = useNav()

  return (
    <aside className="admin-nav" data-open={hydrated && navOpen ? 'true' : undefined}>
      <button type="button" className="admin-nav__close" aria-label="סגירת התפריט" onClick={() => setNavOpen(false)}>
        <X aria-hidden className="admin-icon" />
      </button>
      {children}
    </aside>
  )
}
