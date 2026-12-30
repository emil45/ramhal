'use client'

import { Button, useAllFormFields, useField, useForm, useFormProcessing } from '@payloadcms/ui'
import { BookOpen, MessageCircle } from 'lucide-react'
import { reduceFieldsToValues } from 'payload/shared'

import { AdminBadge } from './AdminBadge.tsx'
import { CopyButton } from './CopyButton.tsx'
import { FULFILMENT_STATUS_TONES } from './FulfilmentStatusBadge.tsx'
import { OrderProgress } from './OrderProgress.tsx'
import { PaymentProviderMark } from './PaymentProviderMark.tsx'
import { PAYMENT_STATUS_TONES } from './PaymentStatusBadge.tsx'
import { useBookCovers } from './useBookCovers.ts'
import { describeBookCount, summariseOrder } from '../../lib/admin/orderSummary.ts'
import { ORDER_STEP_LABELS } from '../../lib/admin/orderSteps.ts'
import { FULFILMENT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../../lib/shop/orderStatus.ts'

import type { FulfilmentStatus } from '../../lib/shop/orderStatus.ts'

const FULFILMENT_STATUS_PATH = 'fulfilmentStatus'

/**
 * The top of an order page, written for the person who packs and posts it:
 * who it goes to, what goes in the parcel, whether it was paid, and one click
 * to move it on. It reads the form's live values, so a corrected address or a
 * new status shows here at once; the raw fields stay below for corrections.
 */
export function OrderSummary() {
  const [fields] = useAllFormFields()
  const { submit } = useForm()
  const processing = useFormProcessing()
  const { setValue: setFulfilmentStatus } = useField<FulfilmentStatus>({ path: FULFILMENT_STATUS_PATH })
  const summary = summariseOrder(reduceFieldsToValues(fields, true))

  const covers = useBookCovers(summary.items.flatMap((item) => item.bookId ?? []))

  async function moveTo(status: FulfilmentStatus) {
    // Shown at once without marking the form as edited; the override is what
    // actually saves it, because the form's state has not re-rendered yet.
    setFulfilmentStatus(status, true)
    await submit({ overrides: { [FULFILMENT_STATUS_PATH]: status } })
  }

  const { recipient, delivery } = summary
  const addressLabel = delivery.kind === 'post' ? [recipient.name, ...delivery.addressLines, delivery.country, recipient.phone].filter(Boolean).join('\n') : ''

  return (
    <section className="order-summary" aria-label="סיכום ההזמנה">
      <header className="order-summary__header">
        <div>
          <h2 className="order-summary__title">הזמנה {summary.orderNumber ?? ''}</h2>
          {summary.placedAt && <p className="order-summary__date">התקבלה ב־{summary.placedAt}</p>}
        </div>
        <div className="order-summary__badges">
          {summary.paymentStatus === 'paid' && <PaymentProviderMark provider={summary.paymentProvider} />}
          {summary.paymentStatus && (
            <AdminBadge tone={PAYMENT_STATUS_TONES[summary.paymentStatus]}>{PAYMENT_STATUS_LABELS[summary.paymentStatus]}</AdminBadge>
          )}
          {summary.fulfilmentStatus && (
            <AdminBadge tone={FULFILMENT_STATUS_TONES[summary.fulfilmentStatus]}>
              {FULFILMENT_STATUS_LABELS[summary.fulfilmentStatus]}
            </AdminBadge>
          )}
        </div>
      </header>

      <OrderProgress order={summary} />

      {summary.paymentStatus !== 'paid' && (
        <p className="order-summary__warning" role="alert">
          ההזמנה עדיין לא שולמה. אין לשלוח אותה.
        </p>
      )}

      <div className="order-summary__columns">
        <div className="order-summary__block">
          <h3 className="order-summary__heading">{delivery.kind === 'pickup' ? 'איסוף עצמי' : 'למי לשלוח'}</h3>
          {delivery.kind === 'post' && delivery.method && (
            <p>
              <AdminBadge tone="neutral">{delivery.method}</AdminBadge>
            </p>
          )}
          <p className="order-summary__recipient">{recipient.name}</p>
          {delivery.kind === 'post' ? (
            <address className="order-summary__address">
              {delivery.addressLines.map((line) => (
                <span key={line}>
                  <bdi>{line}</bdi>
                </span>
              ))}
              <span>{delivery.country}</span>
            </address>
          ) : (
            <p className="order-summary__address">הלקוח יאסוף את ההזמנה מהמכון.</p>
          )}
          <div className="order-summary__shortcuts">
            {delivery.kind === 'post' && <CopyButton text={addressLabel}>העתקת הכתובת</CopyButton>}
            {recipient.whatsAppHref && (
              <a className="admin-button" href={recipient.whatsAppHref} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden className="admin-icon" />
                וואטסאפ
              </a>
            )}
          </div>
          <dl className="order-summary__contact">
            <dt>טלפון</dt>
            <dd>
              <a href={`tel:${recipient.phone}`} dir="ltr">
                {recipient.phone}
              </a>
            </dd>
            <dt>דוא״ל</dt>
            <dd>
              <a href={`mailto:${recipient.email}`} dir="ltr">
                {recipient.email}
              </a>
            </dd>
            <dt>שפה</dt>
            <dd>{summary.language}</dd>
          </dl>
        </div>

        <div className="order-summary__block">
          <h3 className="order-summary__heading">מה לשלוח ({describeBookCount(summary.bookCount)})</h3>
          <table className="order-summary__items">
            <thead>
              <tr>
                <th scope="col">כמות</th>
                <th scope="col" colSpan={2}>
                  ספר
                </th>
                <th scope="col">מחיר</th>
              </tr>
            </thead>
            <tbody>
              {summary.items.map((item, index) => {
                const coverUrl = item.bookId === null ? undefined : covers.get(item.bookId)
                return (
                  <tr key={`${index}-${item.title}`}>
                    <td className="order-summary__quantity">{item.quantity}</td>
                    <td className="order-summary__cover">
                      <span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {coverUrl ? <img src={coverUrl} alt="" /> : <BookOpen aria-hidden />}
                      </span>
                    </td>
                    <td>{item.title}</td>
                    <td>{item.lineTotal}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <dl className="order-summary__totals">
            <dt>ספרים</dt>
            <dd>{summary.subtotal}</dd>
            <dt>משלוח</dt>
            <dd>{summary.shippingIsFree ? 'חינם' : summary.shipping}</dd>
            <dt>{summary.paymentStatus === 'paid' ? 'סה״כ שולם' : 'סה״כ לתשלום'}</dt>
            <dd className="order-summary__total">{summary.total}</dd>
          </dl>
          {summary.paidAt && <p className="order-summary__paid-at">שולם ב־{summary.paidAt}</p>}
        </div>
      </div>

      <footer className="order-summary__actions">
        {summary.nextSteps.map((step, index) => (
          <Button key={step} buttonStyle={index === 0 ? 'primary' : 'secondary'} size="medium" disabled={processing} onClick={() => void moveTo(step)}>
            {ORDER_STEP_LABELS[step]}
          </Button>
        ))}
        {summary.canReopen && (
          <Button buttonStyle="secondary" size="medium" disabled={processing} onClick={() => void moveTo('new')}>
            {ORDER_STEP_LABELS.new}
          </Button>
        )}
        <Button buttonStyle="secondary" size="medium" onClick={() => window.print()}>
          הדפסה
        </Button>
      </footer>
    </section>
  )
}
