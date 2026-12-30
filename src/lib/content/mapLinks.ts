// The address is written with encodeURIComponent, not URLSearchParams: that one turns a space into "+",
// which an app opened from the link may show as a plus sign.

/** Opens the address in Google Maps, in its app where there is one. */
export function googleMapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

/** Opens the address in Waze, ready to drive to. */
export function wazeHref(address: string): string {
  return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`
}
