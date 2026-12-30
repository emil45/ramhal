'use client'

import { useNav } from '@payloadcms/ui'
import { useEffect, useRef } from 'react'

// Payload closes the menu on every page load below 1441px, which is most
// laptops, so each move between sections cost two clicks. From this width
// up there is room for the menu beside the content.
const ROOM_FOR_MENU = '(min-width: 1100px)'

// Kept outside the component, which is mounted anew on every page, so that a
// menu the editor closed stays closed until they open it or reload.
let closedByEditor = false

/** Keeps the menu open on a screen with room for it, unless the editor closed it. */
export function NavOpenOnLaptops() {
  const { hydrated, navOpen, setNavOpen } = useNav()
  const settled = useRef(false)

  useEffect(() => {
    if (!hydrated || !window.matchMedia(ROOM_FOR_MENU).matches) return
    // Payload's own effect, which closes the menu, belongs to a parent and so runs after this one.
    const timer = setTimeout(() => {
      settled.current = true
      if (!closedByEditor) setNavOpen(true)
    })
    return () => clearTimeout(timer)
  }, [hydrated, setNavOpen])

  useEffect(() => {
    // Before that, a closed menu is Payload's doing, not the editor's.
    if (settled.current) closedByEditor = !navOpen
  }, [navOpen])

  return null
}
