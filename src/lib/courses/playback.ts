// Rules of the recorded-lesson player, kept apart from the component so they
// can be tested without a browser.

/** Lectures are often heard faster; these are the steps the speed button cycles through. */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 1.75, 2] as const

export type PlaybackRate = (typeof PLAYBACK_RATES)[number]

/** How far the skip buttons and the lock-screen skip controls jump. */
export const SKIP_SECONDS = 15

// A remembered place this close to either end is not worth returning to: the
// listener had barely started, or had in effect finished the lesson.
const RESUME_MARGIN_SECONDS = 30

export function nextPlaybackRate(current: number): PlaybackRate {
  const index = PLAYBACK_RATES.findIndex((rate) => rate === current)
  return PLAYBACK_RATES[(index + 1) % PLAYBACK_RATES.length] ?? PLAYBACK_RATES[0]
}

/** Where to start a lesson the listener has heard part of, or 0 to start from the beginning. */
export function resumePosition(remembered: number | null, duration: number): number {
  if (remembered === null || !Number.isFinite(remembered) || !Number.isFinite(duration)) return 0
  if (remembered < RESUME_MARGIN_SECONDS || remembered > duration - RESUME_MARGIN_SECONDS) return 0
  return remembered
}

/** A skip forward or back, kept inside the lesson. */
export function skipTo(current: number, by: number, duration: number): number {
  const target = current + by
  const end = Number.isFinite(duration) ? duration : target
  return Math.min(Math.max(0, target), end)
}

/** The key under which the browser remembers how far into a lesson the listener got. */
export function rememberedPositionKey(lessonId: number): string {
  return `recording-position:${lessonId}`
}
