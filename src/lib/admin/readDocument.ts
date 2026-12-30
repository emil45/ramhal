import { LOCALES } from '../locale/locale.ts'

import type { Locale } from '../locale/locale.ts'

/**
 * Safe reading of a Payload document whose shape is not guaranteed: a form
 * still being filled in, or a record imported from the old site that lacks
 * almost anything. What is missing reads as empty instead of throwing.
 */

/** The admin is Hebrew-only, so each site language is named in Hebrew, not in its own script. */
export const LANGUAGE_NAMES: Record<Locale, string> = { he: 'עברית', en: 'אנגלית', fr: 'צרפתית' }

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function readRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : []
}

/** A localized field read with `locale=all` is an object keyed by locale. */
export function readLocalized(value: unknown, locale: Locale): unknown {
  return isRecord(value) ? value[locale] : undefined
}

/** The first language that has the text, Hebrew first, as the admin's own title does. */
export function firstLocalizedText(value: unknown): string {
  for (const locale of LOCALES) {
    const text = readText(readLocalized(value, locale))
    if (text) return text
  }
  return ''
}

/** The address of a populated picture at the asked size, or the original when it was never resized. */
export function mediaUrl(media: unknown, size: 'thumbnail' | 'card'): string | null {
  if (!isRecord(media)) return null
  const sizes = isRecord(media.sizes) ? media.sizes : {}
  const resized = sizes[size]
  return (isRecord(resized) ? readText(resized.url) : '') || readText(media.url) || null
}

/** Rich text counts as written once any of its text nodes holds a visible character. */
export function hasWrittenText(node: unknown): boolean {
  if (!isRecord(node)) return false
  if (readText(node.text)) return true
  const children = isRecord(node.root) ? [node.root] : Array.isArray(node.children) ? node.children : []
  return children.some(hasWrittenText)
}

/** The documents of a REST list answer, by id. */
export function readDocumentsById(answer: unknown): Map<number, Record<string, unknown>> {
  const documents = new Map<number, Record<string, unknown>>()
  for (const document of isRecord(answer) ? readRecords(answer.docs) : []) {
    if (typeof document.id === 'number') documents.set(document.id, document)
  }
  return documents
}
