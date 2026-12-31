'use client'

import Script from 'next/script'
import { useCallback, useEffect, useRef } from 'react'

import type { Locale } from '@/lib/locale/locale'

type Turnstile = {
  render(container: HTMLElement, options: { appearance: 'interaction-only'; language: Locale; sitekey: string; size: 'flexible'; theme: 'light' }): string
  remove(widgetId: string): void
  reset(widgetId: string): void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

type CheckoutBotCheckProps = {
  locale: Locale
  siteKey: string
  /** Changes with every answer from the server: each proof is good for one submission only. */
  submission: unknown
}

/**
 * Cloudflare's check that a person is ordering. Most customers never see it; it
 * shows a box to tick only when it is in doubt. It adds its proof to the form
 * around it as a hidden field.
 */
export function CheckoutBotCheck({ locale, siteKey, submission }: CheckoutBotCheckProps) {
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  const show = useCallback(() => {
    if (!container.current || !window.turnstile || widgetId.current) return
    widgetId.current = window.turnstile.render(container.current, {
      appearance: 'interaction-only',
      language: locale,
      sitekey: siteKey,
      size: 'flexible',
      theme: 'light',
    })
  }, [locale, siteKey])

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = null
    },
    [],
  )

  useEffect(() => {
    if (submission && widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [submission])

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={show} />
      <div ref={container} />
    </>
  )
}
