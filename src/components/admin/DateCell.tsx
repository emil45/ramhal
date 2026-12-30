import { formatAdminDate } from '../../lib/admin/adminDateTime.ts'

import type { DefaultCellComponentProps } from 'payload'

/** A date without its hour, for a field where the hour means nothing: "29 באוקטובר 2026". */
export function DateCell({ cellData }: DefaultCellComponentProps) {
  if (typeof cellData !== 'string' || !cellData) return null
  return <span className="date-time-cell">{formatAdminDate(cellData)}</span>
}
