export const ISRAEL = 'IL'
const ISRAELI_COUNTRY_CODE = '972'
// The shortest and longest international numbers, country code included (E.164).
const INTERNATIONAL_NUMBER = /^\d{8,15}$/

function internationalDigits(phone: string, destinationCountry: string): string {
  const typed = phone.replace(/[^\d+]/g, '')
  if (typed.startsWith('+')) return typed.slice(1)
  if (typed.startsWith('00')) return typed.slice(2)
  if (typed.startsWith(ISRAELI_COUNTRY_CODE)) return typed
  // A local number says nothing about its country. Guessing would open a chat with a stranger.
  if (typed.startsWith('0') && destinationCountry === ISRAEL) return `${ISRAELI_COUNTRY_CODE}${typed.slice(1)}`
  return ''
}

/** Opens a WhatsApp chat with the number, or `null` when the number does not say for certain whose it is. */
export function whatsAppHref(phone: string, destinationCountry: string): string | null {
  const digits = internationalDigits(phone, destinationCountry)
  return INTERNATIONAL_NUMBER.test(digits) ? `https://wa.me/${digits}` : null
}
