/** The address that calls a number, whatever punctuation the editor typed in it. */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
