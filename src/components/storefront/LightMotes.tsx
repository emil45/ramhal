import type { CSSProperties } from 'react'

// Where each mote starts, in percent of the picture, its size in pixels, and
// how long and how late it drifts, in seconds. Written out rather than random so
// the server and the browser draw the same ones.
const MOTES = [
  { x: 14, y: 62, size: 3, duration: 15, delay: 0 },
  { x: 22, y: 38, size: 2, duration: 19, delay: -7 },
  { x: 29, y: 78, size: 4, duration: 17, delay: -11 },
  { x: 36, y: 24, size: 2, duration: 21, delay: -3 },
  { x: 44, y: 55, size: 3, duration: 16, delay: -9 },
  { x: 51, y: 84, size: 2, duration: 20, delay: -14 },
  { x: 58, y: 33, size: 4, duration: 18, delay: -5 },
  { x: 65, y: 66, size: 2, duration: 14, delay: -2 },
  { x: 71, y: 46, size: 3, duration: 22, delay: -16 },
  { x: 78, y: 74, size: 3, duration: 17, delay: -8 },
  { x: 85, y: 29, size: 2, duration: 19, delay: -12 },
  { x: 91, y: 58, size: 4, duration: 21, delay: -6 },
]

/** Dust drifting through the light of the photograph. Decoration only: hidden
 * from assistive technology, and absent when the visitor prefers less motion. */
export function LightMotes() {
  return (
    <span className="light-motes" aria-hidden>
      {MOTES.map(({ x, y, size, duration, delay }) => {
        const style: CSSProperties = {
          left: `${x}%`,
          top: `${y}%`,
          width: size,
          height: size,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
        }
        return <span key={x} style={style} />
      })}
    </span>
  )
}
