import { describe, expect, it } from 'vitest'

import { readBotCheckConfig } from '@/lib/shop/botCheckConfig'

describe('readBotCheckConfig', () => {
  it('reads both keys', () => {
    expect(readBotCheckConfig({ TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' })).toEqual({ siteKey: 'site', secretKey: 'secret' })
  })

  it('is off when neither key is set', () => {
    expect(readBotCheckConfig({ TURNSTILE_SITE_KEY: '' })).toBeNull()
  })

  it('names the missing key when only one is set', () => {
    expect(() => readBotCheckConfig({ TURNSTILE_SITE_KEY: 'site' })).toThrow(/TURNSTILE_SECRET_KEY not set/)
    expect(() => readBotCheckConfig({ TURNSTILE_SECRET_KEY: 'secret' })).toThrow(/TURNSTILE_SITE_KEY not set/)
  })
})
