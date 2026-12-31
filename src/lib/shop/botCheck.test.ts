import { afterEach, describe, expect, it, vi } from 'vitest'

import { readBotCheckAnswer, verifyBotCheck } from '@/lib/shop/botCheck'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('readBotCheckAnswer', () => {
  it('passes a customer Cloudflare vouches for', () => {
    expect(readBotCheckAnswer({ success: true, 'error-codes': [] })).toBe('passed')
  })

  it.each(['invalid-input-response', 'timeout-or-duplicate', 'missing-input-response', 'bad-request'])('refuses a proof that is not good: %s', (code) => {
    expect(readBotCheckAnswer({ success: false, 'error-codes': [code] })).toBe('refused')
  })

  it.each(['internal-error', 'invalid-input-secret', 'missing-input-secret'])('does not blame the customer for %s', (code) => {
    expect(readBotCheckAnswer({ success: false, 'error-codes': [code] })).toBe('unavailable')
  })

  it('refuses a failure that gives no reason, and distrusts an answer of another shape', () => {
    expect(readBotCheckAnswer({ success: false })).toBe('refused')
    expect(readBotCheckAnswer('<html>')).toBe('unavailable')
  })
})

describe('verifyBotCheck', () => {
  it('refuses a missing or impossible proof without asking Cloudflare', async () => {
    const fetchStub = vi.fn()
    vi.stubGlobal('fetch', fetchStub)
    expect(await verifyBotCheck('secret', null)).toBe('refused')
    expect(await verifyBotCheck('secret', '')).toBe('refused')
    expect(await verifyBotCheck('secret', 'x'.repeat(2049))).toBe('refused')
    expect(fetchStub).not.toHaveBeenCalled()
  })

  it('sends the proof with the secret', async () => {
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ success: true }))
    vi.stubGlobal('fetch', fetchStub)
    expect(await verifyBotCheck('secret', 'proof')).toBe('passed')
    expect(fetchStub.mock.calls[0][1]?.body).toBe(JSON.stringify({ secret: 'secret', response: 'proof' }))
  })

  it('keeps the shop open when Cloudflare cannot be reached, and records it', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')))
    expect(await verifyBotCheck('secret', 'proof')).toBe('unavailable')
    expect(log).toHaveBeenCalledOnce()
  })
})
