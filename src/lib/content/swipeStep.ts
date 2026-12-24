// Shorter than this a touch is a tap or an unsteady finger, not a swipe.
const SHORTEST_SWIPE_PIXELS = 48

type Swipe = { x: number; y: number; direction: 'ltr' | 'rtl' }

/** Which way a finger's movement turns the page: 1 for the next item, -1 for
 * the previous, 0 when it was a tap or a scroll. The next item lies on the left
 * in Hebrew and on the right otherwise, so it is pulled in the opposite way. */
export function swipeStep({ x, y, direction }: Swipe): -1 | 0 | 1 {
  if (Math.abs(x) < SHORTEST_SWIPE_PIXELS || Math.abs(x) <= Math.abs(y)) return 0
  const movedTowardsStart = direction === 'rtl' ? x > 0 : x < 0
  return movedTowardsStart ? 1 : -1
}
