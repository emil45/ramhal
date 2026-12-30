import { isRecord, readRecords } from './readDocument.ts'

/** Whether any field, at any depth, is written once per site language. */
export function hasLocalizedField(fields: unknown): boolean {
  return readRecords(fields).some((field) => {
    // Hidden fields are bookkeeping: they give the editor nothing to translate.
    if (isRecord(field.admin) && field.admin.hidden === true) return false
    return field.localized === true || hasLocalizedField(field.fields) || hasLocalizedField(field.tabs) || hasLocalizedField(field.blocks)
  })
}
