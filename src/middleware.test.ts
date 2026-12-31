import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { describe, expect, it } from 'vitest'

import { config, middleware } from './middleware'
import { CART_COOKIE } from '@/lib/shop/cartCookie'
import { LEGACY_CART_COOKIE, LEGACY_CART_MARK_COOKIE } from '@/lib/shop/legacyCart'
import { NextRequest } from 'next/server'

const SITE = 'https://www.ramhal.com'

const isHandled = (path: string) => unstable_doesMiddlewareMatch({ config, url: path, nextConfig: {} })

const open = (path: string, cookies: string[]) =>
  middleware(new NextRequest(`${SITE}${path}`, { headers: { cookie: cookies.map((name) => `${name}=1`).join('; ') } }))

describe('which addresses the middleware handles', () => {
  it.each(['/', '/en/contact', '/contact.html', '/.env', '/en/.env', '/.git/config', '/dump.sql', '/administrator'])('handles %s', (path) => {
    expect(isHandled(path)).toBe(true)
  })

  it.each([
    '/admin', '/admin/collections/books', '/api/books', '/_next/image', '/_next/static/chunks/a.js', '/media/cover.webp',
    '/brand/share-he.jpg', '/logo.png', '/favicon.ico', '/robots.txt', '/sitemap.xml',
  ])('leaves %s alone', (path) => {
    expect(isHandled(path)).toBe(false)
  })

  it('answers a robot looking for passwords with the one stored not-found page', () => {
    expect(open('/.env', [])?.headers.get('x-middleware-rewrite')).toBe(`${SITE}/he/missing-page`)
    expect(open('/en/.git/config', [])?.headers.get('x-middleware-rewrite')).toBe(`${SITE}/en/missing-page`)
  })
})

describe('the cart page', () => {
  it('is the stored empty cart for a visitor without a cart', () => {
    expect(open('/cart', [])?.headers.get('x-middleware-rewrite')).toBe(`${SITE}/he/empty-cart`)
  })

  it.each([CART_COOKIE, LEGACY_CART_COOKIE])('is their own for a visitor with %s', (cookie) => {
    expect(open('/cart', [cookie])?.headers.get('x-middleware-rewrite')).toBe(`${SITE}/he/cart`)
  })
})

describe('the mark of a visitor whose cart the database still holds', () => {
  it('is set in every language for a visitor whose cart has none yet', () => {
    expect(open('/contact', [LEGACY_CART_COOKIE])?.cookies.has(LEGACY_CART_MARK_COOKIE)).toBe(true)
    expect(open('/en/contact', [LEGACY_CART_COOKIE])?.cookies.has(LEGACY_CART_MARK_COOKIE)).toBe(true)
  })

  it('is not set without such a cart, or twice', () => {
    expect(open('/contact', [])?.cookies.has(LEGACY_CART_MARK_COOKIE)).toBe(false)
    expect(open('/contact', [CART_COOKIE])?.cookies.has(LEGACY_CART_MARK_COOKIE)).toBe(false)
    expect(open('/contact', [LEGACY_CART_COOKIE, LEGACY_CART_MARK_COOKIE])?.cookies.has(LEGACY_CART_MARK_COOKIE)).toBe(false)
  })
})
