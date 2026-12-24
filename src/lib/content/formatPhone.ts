// Mobile (05x) and internet (07x) numbers have ten digits, landlines nine.
const TEN_DIGIT_NUMBER = /^(0[57]\d)(\d{3})(\d{4})$/
const LANDLINE_NUMBER = /^(0[23489])(\d{3})(\d{4})$/
const PHONE_PUNCTUATION = /[\s().-]/g

/** An Israeli number grouped the way Israelis read one (`054-123-4567`,
 * `02-123-4567`), whatever grouping the editor typed. Anything else, an
 * international `+972` number included, is shown as it was typed. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(PHONE_PUNCTUATION, '')
  const groups = TEN_DIGIT_NUMBER.exec(digits) ?? LANDLINE_NUMBER.exec(digits)
  return groups ? groups.slice(1).join('-') : phone
}
