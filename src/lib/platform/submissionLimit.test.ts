import { describe, expect, it, vi } from 'vitest'

import { refuseTooManySubmissions } from './submissionLimit'

const limiterAnswering = (success: boolean) => ({ limit: vi.fn().mockResolvedValue({ success }) })

const requestTo = (path: string, method = 'POST') =>
  new Request(`https://www.ramhal.com${path}`, { method, headers: { 'CF-Connecting-IP': '192.0.2.1' } })

describe('refuseTooManySubmissions', () => {
  it('refuses a visitor who is over the limit', async () => {
    const limiter = limiterAnswering(false)
    const answer = await refuseTooManySubmissions(requestTo('/checkout'), limiter)
    expect(answer?.status).toBe(429)
    expect(limiter.limit).toHaveBeenCalledWith({ key: '192.0.2.1' })
  })

  it('lets a visitor within the limit go on', async () => {
    expect(await refuseTooManySubmissions(requestTo('/cart'), limiterAnswering(true))).toBeNull()
  })

  it.each(['/api/webhooks/paypal', '/api/webhooks/grow', '/admin/collections/books/1'])('never counts %s', async (path) => {
    const limiter = limiterAnswering(false)
    expect(await refuseTooManySubmissions(requestTo(path), limiter)).toBeNull()
    expect(limiter.limit).not.toHaveBeenCalled()
  })

  it('never counts reading a page', async () => {
    expect(await refuseTooManySubmissions(requestTo('/administration', 'GET'), limiterAnswering(false))).toBeNull()
  })
})
