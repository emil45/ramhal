const CART_CHANGED_EVENT = 'ramhal:cart-changed'

/** Called after anything changes the cart's cookie, which a browser does not announce by itself. */
export function announceCartChange(): void {
  window.dispatchEvent(new Event(CART_CHANGED_EVENT))
}

/** Returns the function that stops listening. */
export function onCartChange(listener: () => void): () => void {
  window.addEventListener(CART_CHANGED_EVENT, listener)
  return () => window.removeEventListener(CART_CHANGED_EVENT, listener)
}
