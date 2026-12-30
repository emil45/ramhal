import type { CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig } from 'payload'

import { describeDestination, describeOrderContents, describeOrderStage } from '../lib/admin/orderListRow.ts'
import { CURRENCIES } from '../lib/shop/currency.ts'
import { DELIVERY_METHOD_LABELS, DELIVERY_METHODS } from '../lib/shop/deliveryMethod.ts'
import { LOCALES } from '../lib/locale/locale.ts'
import { orderContactFields } from '../lib/shop/orderContact.ts'
import { FULFILMENT_STATUS_LABELS, FULFILMENT_STATUSES, PAYMENT_STATUS_LABELS, PAYMENT_STATUSES } from '../lib/shop/orderStatus.ts'
import { formatPrice } from '../lib/shop/price.ts'

/**
 * A sale, as it was at the moment of sale. Written only by the server
 * (src/lib/shop/placeOrder.ts and src/lib/payment/orderPayment.ts) — the son
 * reads orders and moves them through fulfilment; he never creates one or
 * edits what was sold and for how much. Every money field is a major-unit
 * amount (shekels/dollars/euros), and every line snapshots its book instead
 * of pointing at it.
 */

// Nobody edits these through the admin or the REST API. The server's Local
// API bypasses access control, so it can still write them.
function setByServerOnly(description?: string) {
  return { access: { update: () => false }, admin: { readOnly: true, description } }
}

const MAJOR_UNITS_NOTE = 'סכום בשקלים/דולרים/יורו — עד שתי ספרות עשרוניות.'

const LOCALE_LABELS: Record<(typeof LOCALES)[number], string> = { he: 'עברית', en: 'English', fr: 'Français' }

// Field access already stops the admin and the REST API; this stops server
// code too, because a changed total would silently rewrite what a customer
// was charged.
const refuseChangingTotal: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
  if (operation === 'update' && originalDoc && data.total !== undefined && data.total !== originalDoc.total) {
    throw new Error('An order total can never be changed after the order is placed.')
  }
  return data
}

// A payment event must name its order (the column is NOT NULL), so an order
// cannot go while one points at it. Only an unpaid order can be deleted, and
// its events record a checkout that never completed.
const deletePaymentEvents: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({ collection: 'paymentEvents', where: { order: { equals: id } }, req, overrideAccess: true })
}

// Keeps the top-level contact fields in step with the customer group.
const copyCustomerContact: CollectionBeforeChangeHook = ({ data }) => ({ ...data, ...orderContactFields(data.customer) })

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'הזמנה',
    plural: 'הזמנות',
  },
  admin: {
    group: 'חנות',
    description: 'הזמנות מהאתר. הזמנה חדשה מופיעה אחרי התשלום; כאן מסמנים אותה כארוזה, נשלחה או נאספה.',
    useAsTitle: 'contactName',
    pagination: { defaultLimit: 25 },
    // The order a row is read in when shipping: which order, where it stands, whose,
    // what goes in the parcel and where to, how much, when, and the button that
    // moves it on. Payment and handling status stay available as
    // separate columns and filters; `stage` is the two read as one.
    defaultColumns: ['orderNumber', 'stage', 'contactName', 'contents', 'destination', 'formattedTotal', 'createdAt', 'nextStep'],
    // The placeholder lists top-level fields only, so name and phone are copied up
    // (contactName, contactPhone); the email is still searched, just not named.
    listSearchableFields: ['contactName', 'contactPhone', 'customer.email', 'id'],
    components: {
      beforeListTable: ['/components/admin/OrderQuickFilters#OrderQuickFilters', '/components/admin/DeleteOrders#DeleteOrders'],
    },
  },
  defaultSort: '-createdAt',
  // Bulk edit offered every raw field (name, phone, total) for many orders at
  // once. Handling is moved one order at a time from the order page, which
  // offers only the steps that make sense next (pickup or post, paid or not).
  disableBulkEdit: true,
  // Replaced by DeleteOrders, which says why a paid order stays.
  disableBulkDelete: true,
  access: {
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    create: () => false,
    // An abandoned checkout or a test order may go; a paid order is a record
    // of money received and stays. Payload asks for confirmation first.
    delete: ({ req: { user } }) => (user?.role === 'admin' ? { paymentStatus: { not_equals: 'paid' } } : false),
  },
  hooks: {
    beforeChange: [refuseChangingTotal, copyCustomerContact],
    beforeDelete: [deletePaymentEvents],
  },
  fields: [
    {
      // The order's own id, started at 1001 by its migration: sequential
      // (Postgres's serial), stable (an id never changes), short enough to
      // read down a phone, and searchable in the admin without a second
      // counter that could race or drift.
      name: 'orderNumber',
      type: 'number',
      label: 'מספר',
      virtual: true,
      // The summary at the top of the form shows it; kept as a field for the list column.
      admin: { readOnly: true, components: { Field: '/components/admin/HiddenField#HiddenField' } },
      hooks: { afterRead: [({ data }) => data?.id ?? null] },
    },
    {
      // What the person packing the order reads first. Presentational only:
      // it stores nothing and reads the fields below.
      name: 'orderSummary',
      type: 'ui',
      label: 'סיכום ההזמנה',
      admin: { components: { Field: '/components/admin/OrderSummary#OrderSummary' } },
    },
    {
      // See orderContactFields: written from `customer` on every save, never edited.
      name: 'contactName',
      type: 'text',
      label: 'שם הלקוח',
      admin: { hidden: true },
    },
    {
      name: 'contactPhone',
      type: 'text',
      label: 'טלפון',
      admin: { hidden: true, components: { Cell: '/components/admin/LeftToRightCell#LeftToRightCell' } },
    },
    {
      // Declared here only to give the list its own date cell: Payload adds
      // this exact field (a date, indexed, hidden from the form) when a collection
      // does not, and treats this one as that replacement.
      name: 'createdAt',
      type: 'date',
      label: 'תאריך הזמנה',
      index: true,
      admin: { disableBulkEdit: true, hidden: true, components: { Cell: '/components/admin/DateTimeCell#DateTimeCell' } },
    },
    {
      name: 'paymentStatus',
      type: 'select',
      label: 'סטטוס תשלום',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: PAYMENT_STATUSES.map((value) => ({ label: PAYMENT_STATUS_LABELS[value], value })),
      admin: {
        readOnly: true,
        // Shown as a badge in the summary; kept as a field for the list column and its filter.
        components: { Cell: '/components/admin/PaymentStatusBadge#PaymentStatusBadge', Field: '/components/admin/HiddenField#HiddenField' },
      },
      access: { update: () => false },
    },
    {
      // Null until the order is paid: an abandoned checkout is a pending
      // payment, not an order waiting to be packed, and must not appear in
      // the fulfilment lists.
      name: 'fulfilmentStatus',
      type: 'select',
      label: 'סטטוס טיפול',
      index: true,
      options: FULFILMENT_STATUSES.map((value) => ({ label: FULFILMENT_STATUS_LABELS[value], value })),
      admin: {
        condition: (data) => data.paymentStatus === 'paid',
        // Moved by the summary's buttons, which offer only the steps that make
        // sense next; a free dropdown beside them was a second, emptiable control.
        components: {
          Cell: '/components/admin/FulfilmentStatusBadge#FulfilmentStatusBadge',
          Field: '/components/admin/HiddenField#HiddenField',
        },
      },
    },
    {
      // Shown in full in the summary above; opened only to correct a detail.
      type: 'collapsible',
      label: 'תיקון פרטי הלקוח',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'customer',
          type: 'group',
          label: 'לקוח',
          fields: [
            { name: 'name', type: 'text', label: 'שם', required: true },
            { name: 'email', type: 'email', label: 'דוא״ל', required: true },
            { name: 'phone', type: 'text', label: 'טלפון', required: true },
            {
              name: 'address',
              type: 'group',
              label: 'כתובת למשלוח',
              fields: [
                { name: 'line1', type: 'text', label: 'רחוב ומספר' },
                { name: 'line2', type: 'text', label: 'כתובת — המשך' },
                { name: 'city', type: 'text', label: 'עיר' },
                { name: 'postalCode', type: 'text', label: 'מיקוד' },
              ],
            },
          ],
        },
      ],
    },
    {
      // The record exactly as the server wrote it at the sale; nobody edits
      // these, and the summary above already says what they mean.
      type: 'collapsible',
      label: 'פרטים מלאים של התשלום והמשלוח',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'lines',
          type: 'array',
          label: 'פריטים',
          labels: { singular: 'פריט', plural: 'פריטים' },
          required: true,
          minRows: 1,
          ...setByServerOnly(),
          fields: [
            {
              // Only a convenience link back to the catalogue: the book may be
              // deleted later (the reference then goes blank), and the fields
              // below still say exactly what was sold.
              name: 'book',
              type: 'relationship',
              label: 'ספר',
              relationTo: 'books',
            },
            { name: 'title', type: 'text', label: 'כותרת כפי שנמכרה', required: true },
            {
              name: 'unitPrice',
              type: 'number',
              label: 'מחיר ליחידה ששולם',
              required: true,
              min: 0,
              admin: { description: MAJOR_UNITS_NOTE },
            },
            {
              name: 'currency',
              type: 'select',
              label: 'מטבע',
              required: true,
              options: CURRENCIES.map((currency) => ({ label: currency, value: currency })),
            },
            { name: 'quantity', type: 'number', label: 'כמות', required: true, min: 1 },
            { name: 'shippingUnits', type: 'number', label: 'יחידות משלוח (כפי שנספרו)', required: true, min: 1 },
          ],
        },
        {
          name: 'currency',
          type: 'select',
          label: 'מטבע',
          required: true,
          options: CURRENCIES.map((currency) => ({ label: currency, value: currency })),
          ...setByServerOnly(),
        },
        {
          name: 'subtotal',
          type: 'number',
          label: 'סכום ביניים',
          required: true,
          min: 0,
          ...setByServerOnly(MAJOR_UNITS_NOTE),
        },
        {
          name: 'shippingCost',
          type: 'number',
          label: 'עלות משלוח',
          required: true,
          min: 0,
          ...setByServerOnly(MAJOR_UNITS_NOTE),
        },
        {
          name: 'total',
          type: 'number',
          label: 'סה״כ',
          required: true,
          min: 0,
          ...setByServerOnly(MAJOR_UNITS_NOTE),
        },
        {
          // The order's own amounts never move with the rate; this records what
          // they were worked out from. Empty for shekels and for older orders.
          name: 'exchangeRate',
          type: 'number',
          label: 'שער המטבע בעת ההזמנה',
          ...setByServerOnly('כמה שקלים שוותה יחידה אחת של המטבע. ריק בהזמנה בשקלים.'),
        },
        { name: 'shippingZone', type: 'text', label: 'אזור משלוח', required: true, ...setByServerOnly() },
        { name: 'destinationCountry', type: 'text', label: 'מדינת יעד', required: true, ...setByServerOnly() },
        {
          // Empty on orders placed before customers chose how to receive them.
          name: 'deliveryMethod',
          type: 'select',
          label: 'אופן משלוח',
          options: DELIVERY_METHODS.map((method) => ({ label: DELIVERY_METHOD_LABELS[method], value: method })),
          ...setByServerOnly(),
        },
        {
          // Known for every order, unlike the method above, so handling reads this one.
          name: 'isPickup',
          type: 'checkbox',
          label: 'איסוף עצמי',
          defaultValue: false,
          ...setByServerOnly(),
        },
        { name: 'provider', type: 'text', label: 'ספק תשלום', required: true, ...setByServerOnly() },
        { name: 'providerRef', type: 'text', label: 'מזהה תשלום אצל הספק', index: true, ...setByServerOnly() },
        { name: 'paidAt', type: 'date', label: 'שולם בתאריך', ...setByServerOnly() },
      ],
    },
    {
      // Where the order stands, for the list's status column: see orderStage.
      name: 'stage',
      type: 'text',
      label: 'מצב',
      virtual: true,
      admin: {
        readOnly: true,
        components: { Cell: '/components/admin/OrderStageBadge#OrderStageBadge', Field: '/components/admin/HiddenField#HiddenField' },
      },
      hooks: { afterRead: [({ data }) => (data ? describeOrderStage(data) : null)] },
    },
    {
      // Moves the order on from its row, so a pile of parcels needs no page openings.
      name: 'nextStep',
      type: 'ui',
      label: 'השלב הבא',
      admin: { components: { Cell: '/components/admin/OrderNextStepCell#OrderNextStepCell' } },
    },
    {
      // What goes in the parcel, for the list; the order page has the full table.
      name: 'contents',
      type: 'text',
      label: 'מה הוזמן',
      virtual: true,
      admin: {
        readOnly: true,
        components: { Cell: '/components/admin/TruncatedCell#TruncatedCell', Field: '/components/admin/HiddenField#HiddenField' },
      },
      hooks: { afterRead: [({ data }) => (data ? describeOrderContents(data) : null)] },
    },
    {
      // Where the parcel goes, for the list; the order page has the full address.
      name: 'destination',
      type: 'text',
      label: 'לאן',
      virtual: true,
      admin: {
        readOnly: true,
        components: { Cell: '/components/admin/TruncatedCell#TruncatedCell', Field: '/components/admin/HiddenField#HiddenField' },
      },
      hooks: { afterRead: [({ data }) => (data ? describeDestination(data) : null)] },
    },
    {
      // The total in a form he can read at a glance, with the currency
      // symbol and thousands separators — friendlier than the raw number.
      name: 'formattedTotal',
      type: 'text',
      label: 'סה״כ',
      virtual: true,
      // The summary shows the total; this is for the list column.
      admin: {
        readOnly: true,
        components: { Cell: '/components/admin/OrderTotalCell#OrderTotalCell', Field: '/components/admin/HiddenField#HiddenField' },
      },
      hooks: {
        afterRead: [({ data }) => (data ? formatPrice(data.total, data.currency, 'he') : null)],
      },
    },
    {
      // The language the customer shopped in — which language to expect when
      // the son calls them.
      name: 'locale',
      type: 'select',
      label: 'שפת הלקוח',
      required: true,
      options: LOCALES.map((value) => ({ label: LOCALE_LABELS[value], value })),
      // Read in the summary, beside the phone number.
      admin: { readOnly: true, components: { Field: '/components/admin/HiddenField#HiddenField' } },
      access: { update: () => false },
    },
    {
      // The customer-facing key in confirmation URLs: unguessable, so a
      // guest can reopen their own order page and nobody can walk the
      // sequential order numbers to read someone else's.
      name: 'publicToken',
      type: 'text',
      label: 'מפתח ציבורי',
      required: true,
      unique: true,
      access: { update: () => false },
      admin: { hidden: true },
    },
  ],
}
