import { describe, expect, it } from 'vitest'

import { excerpt } from './excerpt'

import type { RichTextContent } from '@/lib/content/richText'

function richText(...paragraphs: string[]): RichTextContent {
  const base = { direction: null, format: '', indent: 0, version: 1 } as const
  return {
    root: {
      ...base,
      type: 'root',
      children: paragraphs.map((text) => ({ ...base, type: 'paragraph', children: [{ type: 'text', text, version: 1 }] })),
    },
  }
}

describe('excerpt', () => {
  it('joins short paragraphs into one line', () => {
    expect(excerpt(richText('ספר מסילת ישרים', 'עם ביאור'))).toBe('ספר מסילת ישרים עם ביאור')
  })

  it('cuts a long text between words', () => {
    const result = excerpt(richText('word '.repeat(100)))
    expect(result).toMatch(/word…$/)
    expect(result?.length).toBeLessThanOrEqual(201)
  })

  it('is null when nothing is written', () => {
    expect(excerpt(null)).toBeNull()
    expect(excerpt(richText(''))).toBeNull()
  })
})
