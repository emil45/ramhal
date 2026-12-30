import { describe, expect, it } from 'vitest'

import { whatsAppProblem } from './validateContactPhone'

describe('whatsAppProblem', () => {
  it.each(['050-000-0001', '+33 6 00 00 00 03', '02-000-0000'])('accepts %s, which a chat can be opened with', (number) => {
    expect(whatsAppProblem(number, true)).toBeNull()
  })

  it.each(['6 00 00 00 03', '*1234'])('refuses %s when it is marked as having WhatsApp', (number) => {
    expect(whatsAppProblem(number, true)).toEqual(expect.any(String))
  })

  it('leaves a number without WhatsApp alone', () => {
    expect(whatsAppProblem('*1234', false)).toBeNull()
  })
})
