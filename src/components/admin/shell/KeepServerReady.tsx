'use client'

import { useEffect } from 'react'

/** Cloudflare was seen to keep an unused server for at least this long. */
const REMINDER_INTERVAL_MILLISECONDS = 40_000

/** The database sleeps after five minutes without use, and an admin left open on a desk must let it. */
const STILL_IN_USE_MILLISECONDS = 4 * 60_000

const SIGNS_OF_USE = ['pointerdown', 'keydown', 'scroll'] as const

/**
 * Cloudflare stops a server that nobody uses, and the next click then waits a second or more for a new one
 * to start. While an editor is working in the admin, this asks for something small now and then. It is sent
 * without the sign-in, so it queries nothing; only a server that has just started opens a connection for it.
 */
export function KeepServerReady() {
  useEffect(() => {
    let lastUse = Date.now()
    const noteUse = () => {
      lastUse = Date.now()
    }
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastUse > STILL_IN_USE_MILLISECONDS) return
      // A reminder lost to a dropped connection needs no answer: the next one is on its way.
      fetch('/api/users/me', { credentials: 'omit', cache: 'no-store' }).catch(() => undefined)
    }, REMINDER_INTERVAL_MILLISECONDS)
    for (const sign of SIGNS_OF_USE) window.addEventListener(sign, noteUse, { capture: true, passive: true })

    return () => {
      clearInterval(timer)
      for (const sign of SIGNS_OF_USE) window.removeEventListener(sign, noteUse, { capture: true })
    }
  }, [])

  return null
}
