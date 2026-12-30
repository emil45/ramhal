'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { ORDER_MOVED_MESSAGES, ORDER_STEP_LABELS } from '../../lib/admin/orderSteps.ts'
import { patchDocument } from '../../lib/admin/patchDocument.ts'

import type { FulfilmentStatus } from '../../lib/shop/orderStatus.ts'

type OrderStepButtonsProps = {
  orderId: number
  /** Where the order stands now, for undoing the click. */
  status: FulfilmentStatus
  steps: FulfilmentStatus[]
}

/** Moves an order on without opening it. The message that follows offers to undo, since the order may leave the list at once. */
export function OrderStepButtons({ orderId, status, steps }: OrderStepButtonsProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)

  async function moveTo(target: FulfilmentStatus): Promise<boolean> {
    setIsSaving(true)
    const saved = await patchDocument('orders', orderId, { fulfilmentStatus: target }).finally(() => setIsSaving(false))
    if (saved) router.refresh()
    else toast.error(`הזמנה ${orderId} לא עודכנה. נסו שוב.`)
    return saved
  }

  async function takeStep(target: FulfilmentStatus) {
    if (!(await moveTo(target))) return
    toast.success(`הזמנה ${orderId} ${ORDER_MOVED_MESSAGES[target]}.`, {
      action: { label: 'ביטול', onClick: () => void moveTo(status) },
    })
  }

  return (
    <div className="order-steps">
      {steps.map((step, index) => (
        <button
          key={step}
          type="button"
          className={index === 0 ? 'admin-button admin-button--primary' : 'admin-button'}
          disabled={isSaving}
          onClick={() => void takeStep(step)}
        >
          {ORDER_STEP_LABELS[step]}
        </button>
      ))}
    </div>
  )
}
