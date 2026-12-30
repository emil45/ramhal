'use client'

import { X } from 'lucide-react'
import { useSelectedLayoutSegments } from 'next/navigation'
import { useLayoutEffect } from 'react'

import { Button } from '@/components/ui/button'
import { NEW_SITE_NOTICE_CLOSED_KEY } from '@/lib/content/newSiteNotice'

/** The pages from the cart to the receipt, where nothing should distract from paying. */
const PURCHASE_SEGMENTS = ['cart', 'checkout', 'mock-payment', 'order']

function hideNotice() {
  document.documentElement.dataset.newSiteNotice = 'closed'
}

function wasClosedBefore(): boolean {
  try {
    return localStorage.getItem(NEW_SITE_NOTICE_CLOSED_KEY) !== null
  } catch {
    // Some browsers refuse storage altogether; the visitor then sees the notice again.
    return false
  }
}

type NewSiteNoticeProps = {
  closeLabel: string
  contactAction: string
  email: string
  emailSubject: string
  message: string
}

export function NewSiteNotice({ closeLabel, contactAction, email, emailSubject, message }: NewSiteNoticeProps) {
  // Switching language draws a new <html> without running the layout's script again.
  useLayoutEffect(() => {
    if (wasClosedBefore()) hideNotice()
  }, [])

  const [section] = useSelectedLayoutSegments()
  if (section && PURCHASE_SEGMENTS.includes(section)) return null

  function close() {
    // Hidden first: a browser that refuses storage still closes it for this page.
    hideNotice()
    localStorage.setItem(NEW_SITE_NOTICE_CLOSED_KEY, 'true')
  }

  return (
    <aside className="new-site-notice border-b border-rule bg-paper-deep text-teal-deep">
      <div className="page-container flex items-center gap-2">
        <p className="flex-1 py-2.5 text-center text-sm text-balance">
          {message}{' '}
          <a
            href={`mailto:${email}?subject=${encodeURIComponent(emailSubject)}`}
            className="font-semibold underline decoration-gold underline-offset-4 hover:text-teal"
          >
            {contactAction}
          </a>
        </p>
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={close} className="-me-2 hover:bg-paper">
          <X aria-hidden />
        </Button>
      </div>
    </aside>
  )
}
