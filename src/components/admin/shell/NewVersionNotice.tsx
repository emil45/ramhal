'use client'

import { useCallback, useState } from 'react'

import { useServerCheck } from './useServerCheck.ts'
import { SITE_VERSION_HEADER, wasPublishedSince } from '../../../lib/platform/siteVersion.ts'

/**
 * Asks for a reload once a newer version of the site is published. A form opened before it can still be saved,
 * but no longer refreshes itself. Reloading is left to the editor, because it would lose what they typed;
 * with unsaved changes the browser asks before it lets them.
 */
export function NewVersionNotice() {
  const [isOutdated, setIsOutdated] = useState(false)

  useServerCheck(
    useCallback((answer) => {
      // Set on every answer: for a moment during a publish, the old version may still answer the new page.
      setIsOutdated(wasPublishedSince(process.env.SITE_VERSION, answer.headers.get(SITE_VERSION_HEADER)))
    }, []),
  )

  if (!isOutdated) return null
  return (
    <div className="new-version" role="status">
      <p>
        <strong>עלתה גרסה חדשה של המערכת.</strong> שמרו את מה שכתבתם ואז טענו מחדש.
      </p>
      <button type="button" className="admin-button" onClick={() => window.location.reload()}>
        טעינה מחדש
      </button>
    </div>
  )
}
