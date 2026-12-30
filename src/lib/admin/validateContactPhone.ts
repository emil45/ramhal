import { text } from 'payload/shared'

import { ISRAEL, whatsAppHref } from './customerContact.ts'

import type { TextFieldSingleValidation } from 'payload'

type PhoneRow = { hasWhatsApp?: boolean | null }

/** Why a number marked as having WhatsApp cannot have its button, or `null` when it can. Without this the
 * page would leave the button out and the editor would not know. */
export function whatsAppProblem(number: string, hasWhatsApp: boolean): string | null {
  if (!hasWhatsApp || whatsAppHref(number, ISRAEL)) return null
  return 'אי אפשר לפתוח ווטסאפ עם המספר הזה. מספר ישראלי מתחיל ב־0, ומספר מחו״ל בקידומת המדינה, למשל +33.'
}

/** Payload's own check comes first: a custom `validate` replaces it, `required` included. */
export const validateContactPhone: TextFieldSingleValidation = (value, options) => {
  const textResult = text(value, options)
  if (textResult !== true) return textResult
  const { hasWhatsApp }: PhoneRow = options.siblingData
  return whatsAppProblem(value ?? '', hasWhatsApp === true) ?? true
}
