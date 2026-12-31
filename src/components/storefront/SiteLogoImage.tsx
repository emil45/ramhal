import Image from 'next/image'

import type { SiteLogo } from '@/lib/content/siteLogo'

/** Enough pixels for the largest logo the header shows; a sharp screen is served twice as many. */
const LOADED_HEIGHT = 181

type SiteLogoImageProps = {
  /** Sets the height, and the greatest width for a logo wider than the institute's own. */
  className: string
  logo: SiteLogo
  priority?: boolean
}

/** The logo beside the institute's name, which is why it has no text of its own. */
export function SiteLogoImage({ className, logo, priority = false }: SiteLogoImageProps) {
  return (
    <Image
      src={logo.src}
      alt=""
      width={Math.round((LOADED_HEIGHT * logo.width) / logo.height)}
      height={LOADED_HEIGHT}
      className={`w-auto object-contain ${className}`}
      priority={priority}
    />
  )
}
