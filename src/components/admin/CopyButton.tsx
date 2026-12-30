'use client'

import { toast } from '@payloadcms/ui'
import { Copy } from 'lucide-react'

import type { ReactNode } from 'react'

export function CopyButton({ text, children }: { text: string; children: ReactNode }) {
  async function copy() {
    await navigator.clipboard.writeText(text)
    toast.success('הועתק.')
  }

  return (
    <button type="button" className="admin-button" onClick={() => void copy()}>
      <Copy aria-hidden className="admin-icon" />
      {children}
    </button>
  )
}
