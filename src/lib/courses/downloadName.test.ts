import { describe, expect, it } from 'vitest'

import { attachmentDisposition, downloadFileName } from './downloadName'

describe('the name a downloaded lesson is saved under', () => {
  it('is the lesson title', () => {
    expect(downloadFileName('דעת תבונות 01')).toBe('דעת תבונות 01.mp3')
  })

  it('drops characters a file system refuses', () => {
    expect(downloadFileName('שאלה: מה? / תשובה')).toBe('שאלה מה תשובה.mp3')
  })

  it('falls back to a plain name when nothing usable is left', () => {
    expect(downloadFileName(' ?? ')).toBe('lesson.mp3')
  })
})

describe('the download header', () => {
  it('asks the browser to save the file, with the title in UTF-8 and a plain ASCII fallback', () => {
    expect(attachmentDisposition('Pourim')).toBe(`attachment; filename="lesson.mp3"; filename*=UTF-8''Pourim.mp3`)
  })

  it('encodes Hebrew, spaces and apostrophes so the header stays valid', () => {
    expect(attachmentDisposition("עמ' א")).toBe(
      `attachment; filename="lesson.mp3"; filename*=UTF-8''%D7%A2%D7%9E%27%20%D7%90.mp3`,
    )
  })
})
