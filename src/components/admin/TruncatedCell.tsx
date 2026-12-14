import type { DefaultCellComponentProps } from 'payload'

/** A long text kept to one line in a list row; the full text shows on hover. */
export function TruncatedCell({ cellData }: DefaultCellComponentProps) {
  if (typeof cellData !== 'string' || !cellData) return null
  return (
    <span className="truncated-cell" title={cellData}>
      {cellData}
    </span>
  )
}
