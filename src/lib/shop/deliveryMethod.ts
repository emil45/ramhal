/**
 * How an order reaches its customer. The first three are for orders in Israel,
 * where the customer chooses; everything sent abroad goes by airmail.
 */
export const DELIVERY_METHODS = ['registeredMail', 'courier', 'pickup', 'airmail'] as const
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number]

export function readDeliveryMethod(value: unknown): DeliveryMethod | null {
  return DELIVERY_METHODS.find((method) => method === value) ?? null
}

/** The names the person packing orders reads, in the admin. */
export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  registeredMail: 'דואר רשום',
  courier: 'שליח עד הבית',
  pickup: 'איסוף עצמי',
  airmail: 'דואר אוויר',
}
