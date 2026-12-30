import { describe, expect, it } from 'vitest'

import { describeDeleted, describeDeletion, describeNotDeleted, explainPaidOrders, splitByDeletability } from '@/lib/admin/orderDeletion'

describe('splitByDeletability', () => {
  it('keeps only paid orders and lets every other payment status go', () => {
    expect(
      splitByDeletability([
        { id: 1001, paymentStatus: 'paid' },
        { id: 1002, paymentStatus: 'pending' },
        { id: 1003, paymentStatus: 'failed' },
      ]),
    ).toEqual({ deletable: [1002, 1003], paid: [1001] })
  })
})

describe('what the editor is told', () => {
  it('explains why paid orders stay, before anything is confirmed', () => {
    expect(explainPaidOrders([1514, 1515])).toContain('הזמנות 1514, 1515 שולמו ולכן אי אפשר למחוק אותן')
    expect(explainPaidOrders([1514])).toContain('הזמנה 1514 שולמה ולכן אי אפשר למחוק אותה')
    expect(explainPaidOrders([])).toBeNull()
  })

  it('offers no deletion when no chosen order can be deleted', () => {
    expect(describeDeletion([])).toBeNull()
  })

  it('names the orders, in singular and in plural', () => {
    expect(describeDeletion([1003])).toBe('הזמנה 1003 לא שולמה ותימחק לתמיד.')
    expect(describeDeletion([1002, 1003])).toBe('הזמנות 1002, 1003 לא שולמו ויימחקו לתמיד.')
    expect(describeDeleted([1003])).toBe('הזמנה 1003 נמחקה.')
    expect(describeNotDeleted([1002, 1003])).toBe('הזמנות 1002, 1003 לא נמחקו. נסו שוב.')
  })
})
