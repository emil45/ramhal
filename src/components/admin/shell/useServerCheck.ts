import { useEffect } from 'react'

/** Cloudflare was seen to keep an unused server for at least this long. */
const CHECK_INTERVAL_MILLISECONDS = 40_000

/** The database sleeps after five minutes without use, and an admin left open on a desk must let it. */
const STILL_IN_USE_MILLISECONDS = 4 * 60_000

const SIGNS_OF_USE = ['pointerdown', 'keydown', 'scroll'] as const

/**
 * A page of the admin, so that the code every admin page needs is loaded. Asked for without the sign-in it
 * only leads to the sign-in page, and queries nothing.
 */
const CHECKED_PAGE = '/admin/collections/announcements'

/**
 * Asks the server for something small while an editor is working, and hands over the answer. Cloudflare
 * stops a server that nobody uses, and the next click then waits a second or more for a new one to start.
 * An editor who comes back after a while is answered at once. `onAnswer` must stay the same function.
 */
export function useServerCheck(onAnswer: (answer: Response) => void): void {
  useEffect(() => {
    let lastUse = Date.now()
    const isInUse = () => document.visibilityState === 'visible' && Date.now() - lastUse <= STILL_IN_USE_MILLISECONDS
    const check = () => {
      // A check lost to a dropped connection needs no answer: the next one is on its way.
      fetch(CHECKED_PAGE, { credentials: 'omit', cache: 'no-store' }).then(onAnswer, () => undefined)
    }
    const noteUse = () => {
      const cameBack = !isInUse()
      lastUse = Date.now()
      if (cameBack) check()
    }
    const noteReturn = () => {
      if (document.visibilityState !== 'visible') return
      lastUse = Date.now()
      check()
    }
    const timer = setInterval(() => {
      if (isInUse()) check()
    }, CHECK_INTERVAL_MILLISECONDS)
    for (const sign of SIGNS_OF_USE) window.addEventListener(sign, noteUse, { capture: true, passive: true })
    document.addEventListener('visibilitychange', noteReturn)

    return () => {
      clearInterval(timer)
      for (const sign of SIGNS_OF_USE) window.removeEventListener(sign, noteUse, { capture: true })
      document.removeEventListener('visibilitychange', noteReturn)
    }
  }, [onAnswer])
}
