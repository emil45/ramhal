import { NewsStatusBadge } from './NewsStatusBadge.tsx'
import { newsStatus } from '../../lib/admin/newsStatus.ts'

import type { DefaultCellComponentProps } from 'payload'

/** The "on the homepage" column of the announcements and events lists. */
export function NewsStatusCell({ collectionSlug, rowData }: DefaultCellComponentProps) {
  return <NewsStatusBadge status={newsStatus(collectionSlug === 'events' ? 'event' : 'announcement', rowData, new Date())} />
}
