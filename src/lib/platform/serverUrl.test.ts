import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseServerUrl, readServerUrl } from '@/lib/platform/serverUrl'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('parseServerUrl', () => {
  it.each(['http://localhost:3000', 'https://ramhal.ramhal.workers.dev'])('accepts %s', (value) => {
    expect(parseServerUrl(value)).toBe(value)
  })

  it('refuses a value with no protocol', () => {
    expect(() => parseServerUrl('ramhal.ramhal.workers.dev')).toThrow(/http:\/\/ or https:\/\//)
  })

  it('refuses a trailing slash, which the OAuth plugin cannot append to', () => {
    expect(() => parseServerUrl('https://ramhal.ramhal.workers.dev/')).toThrow(/trailing slash/)
  })
})

describe('readServerUrl', () => {
  it('reads SERVER_URL from the environment', () => {
    vi.stubEnv('SERVER_URL', 'https://ramhal.ramhal.workers.dev')

    expect(readServerUrl()).toBe('https://ramhal.ramhal.workers.dev')
  })

  it('fails loudly when SERVER_URL is unset', () => {
    vi.stubEnv('SERVER_URL', undefined)

    expect(() => readServerUrl()).toThrow(/SERVER_URL/)
  })
})
