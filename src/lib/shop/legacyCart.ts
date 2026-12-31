/**
 * Carts used to be kept in the database (the `carts` collection), under a session id in this cookie. A visitor who
 * still has one gets it moved into the cart cookie on their next visit. The cookie lasts 180 days and is no longer
 * given out, so from July 2027 this file, `legacyCartData.ts` and everything that uses them can go.
 */
export const LEGACY_CART_COOKIE = 'ramhal_cart_session'

/** Scripts cannot read the session cookie itself. The middleware sets this beside it, so that the header can. */
export const LEGACY_CART_MARK_COOKIE = 'ramhal_has_cart'

/** Whether a page's `document.cookie` says that the visitor has a cart still to be moved. */
export function hasLegacyCart(pageCookies: string): boolean {
  return pageCookies.split('; ').some((cookie) => cookie.startsWith(`${LEGACY_CART_MARK_COOKIE}=`))
}
