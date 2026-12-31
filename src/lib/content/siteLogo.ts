import { posterSource } from './posterSource.ts'

import type { PosterSource } from './posterSource.ts'
import type { Media } from '@/payload-types'

/** The kinds of picture the site can resize. An SVG is not among them: Next.js refuses it. */
export const LOGO_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp']

const INSTITUTE_LOGO: PosterSource = { src: '/logo.png', width: 362, height: 512 }

export type SiteLogo = PosterSource & {
  /** Whether an editor chose it, so that its shape is not known in advance. */
  isUploaded: boolean
}

/** The picture an editor uploaded as the logo, or the institute's own while there is none. */
export function resolveSiteLogo(uploaded: Media | null): SiteLogo {
  const source = posterSource(uploaded)
  return source ? { ...source, isUploaded: true } : { ...INSTITUTE_LOGO, isUploaded: false }
}
