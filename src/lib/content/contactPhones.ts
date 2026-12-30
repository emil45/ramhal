import { ISRAEL, whatsAppHref } from '@/lib/admin/customerContact'

import type { SiteSetting } from '@/payload-types'

type ContactPhone = { number: string; whatsAppUrl: string | null }

/** The institute's numbers in the order they are shown: the main one, then the others as the editor
 * arranged them, each with the WhatsApp chat it opens when the editor marked that it has one. */
export function contactPhones(contact: NonNullable<SiteSetting['contact']>): ContactPhone[] {
  const mainPhone = contact.phone ? [{ number: contact.phone, whatsAppUrl: null }] : []
  const morePhones = (contact.morePhones ?? []).map(({ number, hasWhatsApp }) => ({
    number,
    whatsAppUrl: hasWhatsApp ? whatsAppHref(number, ISRAEL) : null,
  }))
  return [...mainPhone, ...morePhones]
}
