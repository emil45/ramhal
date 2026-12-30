import { describe, expect, it } from 'vitest'

import { buildRobots, buildSitemap } from './sitemap'

const SERVER_URL = 'https://www.ramhal.com'

const sitemap = buildSitemap(SERVER_URL, { bookSlugs: ['mesilat-yesharim'], recordedSeriesSlugs: ['דעת-תבונות'] })
const addresses = sitemap.map((entry) => entry.url)

describe('buildSitemap', () => {
  it('lists a page in every language, each naming the others', () => {
    const languages = {
      he: `${SERVER_URL}/${encodeURIComponent('ספר')}/mesilat-yesharim`,
      en: `${SERVER_URL}/en/book/mesilat-yesharim`,
      fr: `${SERVER_URL}/fr/livre/mesilat-yesharim`,
    }
    for (const url of Object.values(languages)) {
      expect(sitemap.find((entry) => entry.url === url)?.alternates?.languages).toEqual(languages)
    }
  })

  it('includes the homepage, the contact page and recorded series', () => {
    expect(addresses).toContain(`${SERVER_URL}/`)
    expect(addresses).toContain(`${SERVER_URL}/fr/contact`)
    expect(addresses).toContain(`${SERVER_URL}/recordings/series/${encodeURIComponent('דעת-תבונות')}`)
  })

  it('writes each address once, in plain ASCII', () => {
    expect(new Set(addresses).size).toBe(addresses.length)
    for (const address of addresses) expect(address).toMatch(/^[\x21-\x7e]+$/)
  })

  it('lists nothing that robots.txt keeps out', () => {
    const { rules } = buildRobots(SERVER_URL)
    const disallowed = Array.isArray(rules) ? [] : [rules.disallow ?? []].flat()
    expect(disallowed).toContain('/en/checkout')
    for (const address of addresses) {
      const { pathname } = new URL(address)
      expect(disallowed.filter((path) => pathname.startsWith(path))).toEqual([])
    }
  })
})
