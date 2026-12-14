// How far a poster beside the one in view recedes: drawn at 86% of its size
// and at 45% strength, so it reads as the next sheet in the pile, not a rival.
const SMALLEST_SCALE = 0.86
const FAINTEST_OPACITY = 0.45

export type PosterDepth = { scale: number; opacity: number }

/** How a poster is drawn from how far its centre is from the carousel's
 * centre, in poster widths: full size in the middle, receding linearly until
 * one poster width away, and no further beyond that. */
export function posterDepth(distanceInPosterWidths: number): PosterDepth {
  const distance = Math.min(Math.abs(distanceInPosterWidths), 1)
  return {
    scale: 1 - (1 - SMALLEST_SCALE) * distance,
    opacity: 1 - (1 - FAINTEST_OPACITY) * distance,
  }
}
