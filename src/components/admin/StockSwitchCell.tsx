'use client'

import { toast } from '@payloadcms/ui'
import { useState } from 'react'

import { patchDocument } from '../../lib/admin/patchDocument.ts'
import { readText } from '../../lib/admin/readDocument.ts'

import type { DefaultCellComponentProps } from 'payload'

/** Whether a book can be ordered, as a switch in its row: running out is the change made most often, and never needs the book's page. */
export function StockSwitchCell({ cellData, rowData }: DefaultCellComponentProps) {
  const [inStock, setInStock] = useState(Boolean(cellData))
  const [isSaving, setIsSaving] = useState(false)
  const title = readText(rowData.displayTitle)

  async function toggle() {
    setIsSaving(true)
    const saved = await patchDocument('books', rowData.id, { inStock: !inStock }).finally(() => setIsSaving(false))
    if (!saved) {
      toast.error(`״${title}״ לא עודכן. נסו שוב.`)
      return
    }
    setInStock(!inStock)
    toast.success(inStock ? `״${title}״ סומן כאזל. אי אפשר להזמין אותו באתר.` : `״${title}״ חזר למלאי.`)
  }

  return (
    <button type="button" role="switch" className="stock-switch" aria-checked={inStock} aria-label={`${title}: במלאי`} disabled={isSaving} onClick={() => void toggle()}>
      <span aria-hidden className="stock-switch__track" />
      {inStock ? 'במלאי' : 'אזל'}
    </button>
  )
}
