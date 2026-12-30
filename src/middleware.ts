import { NextResponse } from 'next/server'

import legacyRedirects from '@/lib/locale/legacyRedirects.json'
import { DEFAULT_LOCALE } from '@/lib/locale/locale'
import { findLegacyRedirect } from '@/lib/locale/legacyRedirects'
import { findCanonicalAddress } from '@/lib/platform/canonicalAddress'
import { readServerUrl } from '@/lib/platform/serverUrl'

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

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

function hasLocalePrefix(pathname: string): boolean {
  return PREFIXED_LOCALES.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))
}

/**
 * Four unrelated jobs, kept in one function because Next only supports one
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
 * 3. A request on another address of this site goes permanently to the same page
 *    on SERVER_URL. The API is left out: payment notices that still name the
 *    other address must be answered there, because their senders do not follow redirects.
 *
 * 4. Hebrew-at-the-root locale routing: app/(frontend)/[locale] handles
 *    every locale uniformly, including Hebrew, so an unprefixed request is
 *    rewritten onto /he/... — invisibly to the visitor, who never sees a
 *    /he in the URL.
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
    return NextResponse.redirect(new URL(legacyTarget, readServerUrl()), 301)
  }

  const canonicalAddress = findCanonicalAddress(readServerUrl(), { host, pathname, search: request.nextUrl.search })
  if (canonicalAddress) return NextResponse.redirect(canonicalAddress, 308)

  if (isAdminPath(pathname)) return undefined

  if (!hasLocalePrefix(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = `/${DEFAULT_LOCALE}${pathname}`
    return NextResponse.rewrite(url)
  }

  return undefined
}

export const config = {
  // Paths with a file extension are static files and skip the middleware — except the
  // legacy sites' own page addresses, which all end in .html or .asp.
  matcher: ['/api/dev-(.*)', '/admin/:path*', '/((?!admin|api|_next|favicon.ico|media/|.*\\.(?![hH][tT][mM][lL]$|[aA][sS][pP]$)).*)'],
}
