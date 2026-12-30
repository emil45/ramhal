import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { readNewsRow } from './readNewsRow.ts'
import { inLanguages } from '../../lib/admin/newsSummary.ts'

import type { DefaultServerCellComponentProps } from 'payload'

/** The "on the homepage" column of the announcements and events lists: whether it is there, and in which languages. */
export async function NewsStatusCell(props: DefaultServerCellComponentProps) {
  const summary = await readNewsRow(props)
  if (!summary) return null
  return (
    <span className="news-status">
      <NewsStatusBadge status={summary.status} />
      {summary.shownIn.length > 0 && <span>{inLanguages(summary.shownIn)}</span>}
    </span>
  )
}
