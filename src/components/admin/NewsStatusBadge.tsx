import { AdminBadge } from './AdminBadge.tsx'
import { NEWS_STATUS_LABELS } from '../../lib/admin/newsStatus.ts'

import type { BadgeTone } from './AdminBadge.tsx'
import type { NewsStatus } from '../../lib/admin/newsStatus.ts'

const NEWS_STATUS_TONES: Record<NewsStatus, BadgeTone> = { shown: 'positive', past: 'attention', noPicture: 'negative' }

/** Whether a news item is on the homepage, as the list, its own page and the dashboard all say it. */
export function NewsStatusBadge({ status }: { status: NewsStatus }) {
  return <AdminBadge tone={NEWS_STATUS_TONES[status]}>{NEWS_STATUS_LABELS[status]}</AdminBadge>
}
