import { QuickFilters } from './QuickFilters.tsx'
import { countOrderListFilters } from '../../lib/admin/orderListFilters.ts'

import type { ListViewServerProps } from 'payload'

/** One-click views above the orders list — see ORDER_LIST_FILTERS. */
export async function OrderQuickFilters({ payload, searchParams }: ListViewServerProps) {
  return <QuickFilters filters={await countOrderListFilters(payload)} searchParams={searchParams} />
}
