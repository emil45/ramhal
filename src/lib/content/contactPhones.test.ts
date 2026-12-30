import { describe, expect, it } from 'vitest'

import { contactPhones } from '@/lib/content/contactPhones'

describe('contactPhones', () => {
  it('lists the main number first, then the others in the editor’s order', () => {
    const phones = contactPhones({ phone: '02-000-0000', morePhones: [{ number: '050-000-0001' }, { number: '050-000-0002' }] })
    expect(phones.map((phone) => phone.number)).toEqual(['02-000-0000', '050-000-0001', '050-000-0002'])
  })

  it('opens WhatsApp only for the numbers marked as having it', () => {
    const phones = contactPhones({
      morePhones: [
        { number: '050-000-0001', hasWhatsApp: true },
        { number: '050-000-0002', hasWhatsApp: false },
        { number: '+33 6 00 00 00 03', hasWhatsApp: true },
      ],
    })
    expect(phones.map((phone) => phone.whatsAppUrl)).toEqual(['https://wa.me/972500000001', null, 'https://wa.me/33600000003'])
  })

  it('is empty when no number is filled in', () => {
    expect(contactPhones({ phone: '', morePhones: [] })).toEqual([])
  })
})
