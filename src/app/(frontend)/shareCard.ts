import { getDictionary } from '@/app/(frontend)/dictionary'
import { LOCALE_CONFIG } from '@/lib/locale/locale'
import { SHARE_HEIGHT, SHARE_WIDTH } from '@/lib/platform/sharePicture'

import type { Metadata } from 'next'
import type { Locale } from '@/lib/locale/locale'

/** What a link to a page shows in WhatsApp and the like: the page's own picture, or the institute's card
 * when it has none. The title and text are left out because Next.js takes them from the page's own. */
export function shareCard(locale: Locale, picture: string | null): Metadata['openGraph'] {
  return {
    type: 'website',
    siteName: getDictionary(locale).nav.home,
    locale: LOCALE_CONFIG[locale].intlTag.replace('-', '_'),
    images: { url: picture ?? `/brand/share-${locale}.jpg`, width: SHARE_WIDTH, height: SHARE_HEIGHT, type: 'image/jpeg' },
  }
}
