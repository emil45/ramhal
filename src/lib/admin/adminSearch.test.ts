import { describe, expect, it } from 'vitest'

import { ADMIN_SEARCH_SECTIONS, adminSearchUrl, readSearchResults } from '@/lib/admin/adminSearch'

function section(slug: string) {
  const found = ADMIN_SEARCH_SECTIONS.find((candidate) => candidate.slug === slug)
  if (!found) throw new Error(`No search section "${slug}"`)
  return found
}

function conditions(slug: string, text: string) {
  return [...new URL(adminSearchUrl(section(slug), text), 'http://localhost').searchParams].filter(([key]) => key.startsWith('where'))
}

describe('searching the whole admin', () => {
  it('finds an order by its customer or by its number', () => {
    expect(conditions('orders', 'כהן')).toEqual([
      ['where[or][0][contactName][like]', 'כהן'],
      ['where[or][1][contactPhone][like]', 'כהן'],
      ['where[or][2][customer.email][like]', 'כהן'],
    ])
    expect(conditions('orders', '1042')).toContainEqual(['where[or][3][id][equals]', '1042'])
  })

  it('does not read a phone number as an order number', () => {
    expect(conditions('orders', '0501234567').some(([key]) => key.includes('[id]'))).toBe(false)
  })

  it('shows where a found order stands', () => {
    const [result] = readSearchResults(section('orders'), {
      docs: [{ id: 1042, contactName: 'יעקב כהן', paymentStatus: 'paid', fulfilmentStatus: 'packed', isPickup: true }],
    })
    expect(result).toEqual({ href: '/admin/collections/orders/1042', title: 'יעקב כהן · הזמנה 1042', detail: 'ארוזה · איסוף עצמי' })
  })

  it('reads a failed search as no results', () => {
    expect(readSearchResults(section('books'), { errors: [] })).toEqual([])
  })
})
