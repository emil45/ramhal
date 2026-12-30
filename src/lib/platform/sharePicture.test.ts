import { describe, expect, it, vi } from 'vitest'

import {
  bookSharePicture,
  frameSharePicture,
  photographSharePicture,
  requestedShareFit,
  SHARE_HEIGHT,
  SHARE_WIDTH,
} from './sharePicture'

const SITE = 'https://www.ramhal.com'

function picture(width: number, height: number) {
  return { url: 'https://media.example/original.webp', width, height }
}

function fitOf(address: string | null) {
  return address ? requestedShareFit(new Request(new URL(address, SITE))) : null
}

function imagesBinding() {
  const output = vi.fn(async () => ({
    response: () => new Response('jpeg', { headers: { 'Content-Type': 'image/jpeg' } }),
  }))
  const transform = vi.fn(() => ({ output }))
  return { binding: { input: () => ({ transform }) }, transform }
}

describe('the picture of a shared page', () => {
  it('always shows a book whole, even a wide wrap-around cover', () => {
    expect(fitOf(bookSharePicture(picture(800, 1053)))).toBe('whole')
    expect(fitOf(bookSharePicture(picture(1600, 900)))).toBe('whole')
  })

  it('fills the frame with a landscape photograph and keeps a portrait whole', () => {
    expect(fitOf(photographSharePicture(picture(1600, 1200)))).toBe('filled')
    expect(fitOf(photographSharePicture(picture(900, 1200)))).toBe('whole')
  })

  it('has no address without a picture, so that the page keeps the general one', () => {
    expect(bookSharePicture(undefined)).toBeNull()
    expect(photographSharePicture(null)).toBeNull()
  })
})

describe('requestedShareFit', () => {
  it('leaves ordinary resized pictures and unknown values alone', () => {
    expect(requestedShareFit(new Request(`${SITE}/_next/image?url=%2Flogo.png&w=640&q=75`))).toBeNull()
    expect(requestedShareFit(new Request(`${SITE}/_next/image?url=%2Flogo.png&w=640&q=75&share=other`))).toBeNull()
  })
})

describe('frameSharePicture', () => {
  it('answers with a landscape JPEG', async () => {
    const { binding, transform } = imagesBinding()
    const framed = await frameSharePicture(new Response('webp'), 'whole', binding)
    expect(framed.headers.get('Content-Type')).toBe('image/jpeg')
    expect(transform).toHaveBeenCalledWith(expect.objectContaining({ width: SHARE_WIDTH, height: SHARE_HEIGHT, fit: 'pad' }))
  })

  it('passes a failure on without framing it', async () => {
    const { binding, transform } = imagesBinding()
    const failure = await frameSharePicture(new Response('gone', { status: 404 }), 'filled', binding)
    expect(failure.status).toBe(404)
    expect(transform).not.toHaveBeenCalled()
  })
})
