import { NextResponse } from 'next/server'

import legacyRedirects from '@/lib/locale/legacyRedirects.json'
import { DEFAULT_LOCALE } from '@/lib/locale/locale'
import { findLegacyRedirect } from '@/lib/locale/legacyRedirects'
import { storedPageFor } from '@/lib/locale/storedPageFor'
import { CART_COOKIE, CART_COOKIE_MAX_AGE_SECONDS } from '@/lib/shop/cartCookie'
import { LEGACY_CART_COOKIE, LEGACY_CART_MARK_COOKIE } from '@/lib/shop/legacyCart'

import type { NextRequest } from 'next/server'

/**
 * Prefixed locales only — Hebrew is the default and carries no URL prefix
 *. Adding a fourth locale means adding it here; no
 * other routing change is required.
 */
const PREFIXED_LOCALES = ['en', 'fr']

function isDevApiPath(pathname: string): boolean {
  return /^\/api\/dev-/.test(pathname)
}

function hasLocalePrefix(pathname: string): boolean {
  return PREFIXED_LOCALES.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))
}

function markLegacyCart(request: NextRequest, response: NextResponse): NextResponse {
  if (request.cookies.has(LEGACY_CART_COOKIE) && !request.cookies.has(LEGACY_CART_MARK_COOKIE)) {
    response.cookies.set(LEGACY_CART_MARK_COOKIE, '1', { maxAge: CART_COOKIE_MAX_AGE_SECONDS, path: '/', sameSite: 'lax' })
  }
  return response
}

/**
 * Five unrelated jobs, kept in one function because Next only supports one
 * such file per project. It is `middleware.ts`, the older name for `proxy.ts`,
 * because a proxy always runs on Node.js, which the Cloudflare adapter supports
 * only experimentally; middleware runs on the edge runtime, which it supports fully.
 *
 * 1. Every /api/dev-* route (dev-migrate and dev-generate-types —
 *    a privileged one-off Payload Local API operation, run through Next's
 *    bundler because the CLI can't load this project's config) is
 *    unreachable in production, before its route handler ever runs. Each
 *    handler has its own independent check for the same thing — see the
 *    security note at the top of src/app/(payload)/api/dev-migrate/route.ts
 *    for why both layers exist.
 *
 * 2. A request on the legacy domain (ramhal.com) for a page of the old site goes
 *    permanently to its equivalent here, when there is one
 *    (src/lib/locale/legacyRedirects.json). A legacy URL with
 *    no equivalent falls through and 404s.
 *
 * 3. An address no page can have, and the cart of a visitor without one, are
 *    answered with a stored page: rendering them would wake the database, and
 *    robots ask for them day and night (src/lib/locale/storedPageFor.ts).
 *
 * 4. Hebrew-at-the-root locale routing: app/(frontend)/[locale] handles
 *    every locale uniformly, including Hebrew, so an unprefixed request is
 *    rewritten onto /he/... — invisibly to the visitor, who never sees a
 *    /he in the URL.
 *
 * 5. A visitor whose cart the database still holds gets a mark that the
 *    header's script can read (src/lib/shop/legacyCart.ts).
 */
export function middleware(request: NextRequest): NextResponse | undefined {
  const { pathname } = request.nextUrl

  if (isDevApiPath(pathname)) {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(null, { status: 404 })
    }
    return undefined
  }

  const host = request.headers.get('host')
  const legacyTarget = findLegacyRedirect(legacyRedirects, host, pathname)
  if (legacyTarget) {
    const url = request.nextUrl.clone()
    url.pathname = legacyTarget
    url.search = ''
    return NextResponse.redirect(url, 301)
  }

  const storedPage = storedPageFor(pathname, request.cookies.has(CART_COOKIE) || request.cookies.has(LEGACY_CART_COOKIE))
  if (storedPage) {
    const url = request.nextUrl.clone()
    url.pathname = storedPage
    url.search = ''
    return markLegacyCart(request, NextResponse.rewrite(url))
  }

  if (!hasLocalePrefix(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = `/${DEFAULT_LOCALE}${pathname}`
    return markLegacyCart(request, NextResponse.rewrite(url))
  }

  return markLegacyCart(request, NextResponse.next())
}

export const config = {
  // Everything but the admin, the API and the files the site really has. Cloudflare answers for a file in public/
  // before this runs, and `next start` does not, so a new one there is added here. An address with a dot that is no
  // file of ours is robots looking for passwords and backups (/.env, /dump.sql): left out, each one is rendered and
  // stored as a page of its own. The legacy sites' own page addresses all end in .html or .asp.
  matcher: [
    '/api/dev-(.*)',
    '/((?!(?:admin|api|_next)(?:/|$)|media/|brand/|logo\\.png$|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$).*)',
  ],
}
