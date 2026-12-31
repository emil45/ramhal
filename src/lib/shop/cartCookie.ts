/** Holds the visitor's cart session. It is set with the first book added, so a visitor without it has an empty cart. */
export const CART_COOKIE = 'ramhal_cart_session'

export const CART_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180 // 180 days

/**
 * Says only that the visitor has a cart. Scripts cannot read the session cookie itself, and without this the
 * header would have to ask the server on every page of every visitor, nearly all of whom have no cart. The
 * middleware sets it beside the session cookie.
 */
export const HAS_CART_COOKIE = 'ramhal_has_cart'

/** Whether a page's `document.cookie` says that the visitor has a cart. */
export function hasCart(pageCookies: string): boolean {
  return pageCookies.split('; ').some((cookie) => cookie.startsWith(`${HAS_CART_COOKIE}=`))
}
