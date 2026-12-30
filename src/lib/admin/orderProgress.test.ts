import { describe, expect, it } from 'vitest'

import { orderProgress } from '@/lib/admin/orderProgress'

import type { OrderSummary } from '@/lib/admin/orderSummary'

const BY_POST: OrderSummary['delivery'] = { kind: 'post', method: null, addressLines: [], city: 'חיפה', country: 'ישראל' }

function states(paymentStatus: OrderSummary['paymentStatus'], fulfilmentStatus: OrderSummary['fulfilmentStatus']) {
  return orderProgress({ paymentStatus, fulfilmentStatus, delivery: BY_POST })?.map((step) => step.state)
}

describe('orderProgress', () => {
  it('waits for the payment before anything else', () => {
    expect(states('pending', null)).toEqual(['done', 'next', 'later', 'later'])
  })

  it('points at the step that comes next', () => {
    expect(states('paid', 'new')).toEqual(['done', 'done', 'next', 'later'])
    expect(states('paid', 'packed')).toEqual(['done', 'done', 'done', 'next'])
    expect(states('paid', 'posted')).toEqual(['done', 'done', 'done', 'done'])
  })

  it('ends with the customer collecting the parcel on a pickup order', () => {
    const steps = orderProgress({ paymentStatus: 'paid', fulfilmentStatus: 'collected', delivery: { kind: 'pickup' } })
    expect(steps?.at(-1)).toEqual({ label: 'נאספה', state: 'done' })
  })

  it('shows no way forward for an order whose payment failed', () => {
    expect(states('failed', null)).toBeUndefined()
    expect(orderProgress({ paymentStatus: 'cancelled', fulfilmentStatus: null, delivery: BY_POST })).toBeNull()
  })
})
