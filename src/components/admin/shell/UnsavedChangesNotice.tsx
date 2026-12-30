'use client'

import { useDocumentInfo, useFormModified } from '@payloadcms/ui'

/** Beside the save button: whether what is on screen is already on the site. Saving is publishing, so the two are one question. */
export function UnsavedChangesNotice() {
  const isModified = useFormModified()
  const { id, globalSlug } = useDocumentInfo()

  if (isModified) {
    return (
      <span className="save-notice save-notice--unsaved" role="status">
        יש שינויים שלא נשמרו
      </span>
    )
  }
  if (id === undefined && !globalSlug) return null
  return <span className="save-notice">הכול שמור</span>
}
