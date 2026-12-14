import { formatAdminCompactDateTime } from '../../lib/admin/adminDateTime.ts'

import type { DefaultCellComponentProps } from 'payload'

/** A timestamp as "29.10.2026, 23:06", in place of Payload's month-first, 12-hour default; short, so the row stays on one line. */
export function DateTimeCell({ cellData }: DefaultCellComponentProps) {
  if (typeof cellData !== 'string' || !cellData) return null
  // Digits and a comma would otherwise be reordered by the right-to-left row.
  return (
    <bdi dir="ltr" className="date-time-cell">
      {formatAdminCompactDateTime(cellData)}
    </bdi>
  )
}
