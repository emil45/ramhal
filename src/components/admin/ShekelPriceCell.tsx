import { formatPrice } from '../../lib/shop/price.ts'

import type { DefaultCellComponentProps } from 'payload'

/** The book's one price, as money rather than a bare number. */
export function ShekelPriceCell({ cellData }: DefaultCellComponentProps) {
  // elevation-400 on paper measures 2.53:1, well below WCAG AA's 4.5:1; elevation-700 measures 8.85:1.
  if (typeof cellData !== 'number') return <span style={{ color: 'var(--theme-elevation-700)' }}>—</span>
  return <span>{formatPrice(cellData, 'ILS', 'he')}</span>
}
