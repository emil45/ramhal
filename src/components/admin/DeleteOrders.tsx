'use client'

import { toast, useAuth, useSelection } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import { deleteOrder, fetchOrdersForDeletion } from '../../lib/admin/deleteOrders.ts'
import { describeDeleted, describeDeletion, describeNotDeleted, explainPaidOrders, splitByDeletability } from '../../lib/admin/orderDeletion.ts'

type Choice = ReturnType<typeof splitByDeletability>

/**
 * Deletes the orders ticked in the list, in place of Payload's own bulk delete:
 * that one skips the paid orders the access rule protects without a word, and
 * then reports success. This one says which orders stay, and why, before asking.
 */
export function DeleteOrders() {
  const router = useRouter()
  const { permissions } = useAuth()
  const { selected, setSelection } = useSelection()
  const dialog = useRef<HTMLDialogElement>(null)
  const [choice, setChoice] = useState<Choice>({ deletable: [], paid: [] })
  const [isBusy, setIsBusy] = useState(false)

  const selectedIds = [...selected].filter(([, isSelected]) => isSelected).map(([id]) => Number(id))
  if (selectedIds.length === 0 || !permissions?.collections?.orders?.delete) return null

  async function openDialog() {
    setIsBusy(true)
    const orders = await fetchOrdersForDeletion(selectedIds).finally(() => setIsBusy(false))
    if (!orders) {
      toast.error('ההזמנות לא נטענו. נסו שוב.')
      return
    }
    setChoice(splitByDeletability(orders))
    dialog.current?.showModal()
  }

  async function deleteChosen() {
    setIsBusy(true)
    const deleted: number[] = []
    const kept: number[] = []
    try {
      for (const id of choice.deletable) {
        if (await deleteOrder(id)) deleted.push(id)
        else kept.push(id)
      }
    } finally {
      setIsBusy(false)
      dialog.current?.close()
      router.refresh()
    }
    deleted.forEach((id) => setSelection(id))
    if (deleted.length > 0) toast.success(describeDeleted(deleted))
    if (kept.length > 0) toast.error(describeNotDeleted(kept))
  }

  const paidExplanation = explainPaidOrders(choice.paid)
  const deletion = describeDeletion(choice.deletable)

  return (
    <div className="delete-orders">
      <span>{selectedIds.length === 1 ? 'נבחרה הזמנה אחת' : `נבחרו ${selectedIds.length} הזמנות`}</span>
      <button type="button" className="admin-button" disabled={isBusy} onClick={() => void openDialog()}>
        מחיקה
      </button>

      <dialog ref={dialog} className="admin-dialog" aria-labelledby="delete-orders-title">
        <h2 id="delete-orders-title">
          {!deletion && 'אי אפשר למחוק'}
          {deletion && (choice.deletable.length === 1 ? 'למחוק את ההזמנה?' : 'למחוק את ההזמנות?')}
        </h2>
        {paidExplanation && <p>{paidExplanation}</p>}
        {deletion && <p>{deletion}</p>}
        <div className="admin-dialog__actions">
          {deletion && (
            <button type="button" className="admin-button admin-button--danger" disabled={isBusy} onClick={() => void deleteChosen()}>
              {choice.deletable.length === 1 ? 'מחיקת ההזמנה' : `מחיקת ${choice.deletable.length} הזמנות`}
            </button>
          )}
          <button type="button" className="admin-button" onClick={() => dialog.current?.close()}>
            {deletion ? 'ביטול' : 'סגירה'}
          </button>
        </div>
      </dialog>
    </div>
  )
}
