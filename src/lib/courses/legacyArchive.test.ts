import { describe, expect, it } from 'vitest'

import { compareLegacyPaths, lessonForFile, needsReencoding, readableTitle, seriesForFile } from './legacyArchive'

describe('the series a legacy file belongs to', () => {
  it('is the folder under the topic folder', () => {
    expect(seriesForFile('עברית/ספרים/דעת תבונות/שיעור 1.mp3')).toEqual({
      folder: 'עברית/ספרים/דעת תבונות/',
      title: 'דעת תבונות',
      slug: 'he-דעת-תבונות',
      language: 'he',
      topic: 'books',
      topicGuessed: false,
    })
  })

  it('keeps a book taught in parts as one series', () => {
    expect(seriesForFile('עברית/ספרים/דרך ה/ב/שיעור 3.mp3')?.folder).toBe('עברית/ספרים/דרך ה/')
  })

  it('is named after the topic folder when the file lies directly in it', () => {
    const series = seriesForFile('FRANCAIS/KABBALE/LA BRISURE DES VASES.MP3')
    expect(series?.folder).toBe('FRANCAIS/KABBALE/')
    expect(series?.title).toBe('Kabbale')
    expect(series?.topic).toBe('themes')
  })

  it('maps both languages’ topic folders onto the same topics', () => {
    expect(seriesForFile('FRANCAIS/LES FETES/POURIM/x.mp3')?.topic).toBe('festivals')
    expect(seriesForFile('עברית/חגים/פורים/x.mp3')?.topic).toBe('festivals')
    expect(seriesForFile('FRANCAIS/MEDITATION/MEDITATION 2015/x.mp3')?.topic).toBe('meditation')
  })

  it('files an unknown topic folder under general themes and flags it for the editor', () => {
    const series = seriesForFile('FRANCAIS/DIVERS/QUELQUE CHOSE/x.mp3')
    expect(series?.topic).toBe('themes')
    expect(series?.topicGuessed).toBe(true)
  })

  it('gives series of the two languages different slugs even when their titles match', () => {
    expect(seriesForFile('FRANCAIS/KABBALE/CHEM MAB/x.mp3')?.slug).toBe('fr-chem-mab')
  })

  it('refuses a path outside the language and topic layout', () => {
    expect(seriesForFile('ENGLISH/BOOKS/x.mp3')).toBeNull()
    expect(seriesForFile('עברית/x.mp3')).toBeNull()
  })
})

describe('a readable title', () => {
  it('turns capitals into sentence case', () => {
    expect(readableTitle('L HOMME ET LA MERKAVA')).toBe('L homme et la merkava')
  })

  it('collapses doubled spaces and underscores', () => {
    expect(readableTitle('אדיר במרום  2014')).toBe('אדיר במרום 2014')
    expect(readableTitle('shiur_01')).toBe('shiur 01')
  })

  it('leaves a title in mixed case alone', () => {
    expect(readableTitle('Kavanot du Chema')).toBe('Kavanot du Chema')
  })
})

describe('a lesson’s title', () => {
  it('is the file name without its extension', () => {
    const path = 'עברית/ספרים/דעת תבונות/דעת תבונות 01.mp3'
    const series = seriesForFile(path)
    if (!series) throw new Error('expected a series')
    expect(lessonForFile(path, series).title).toBe('דעת תבונות 01')
  })

  it('is led by the sub-folder name when the series is taught in parts', () => {
    const path = 'עברית/ספרים/דרך ה/ב/שיעור 3.mp3'
    const series = seriesForFile(path)
    if (!series) throw new Error('expected a series')
    expect(lessonForFile(path, series).title).toBe('ב · שיעור 3')
  })
})

describe('the teaching order', () => {
  it('compares numbers as numbers', () => {
    const paths = ['a/שיעור 10.mp3', 'a/שיעור 2.mp3', 'a/שיעור 1.mp3']
    expect([...paths].sort(compareLegacyPaths)).toEqual(['a/שיעור 1.mp3', 'a/שיעור 2.mp3', 'a/שיעור 10.mp3'])
  })
})

describe('re-encoding for speech', () => {
  it('re-encodes stereo or high-bitrate sources', () => {
    expect(needsReencoding({ bitrateKbps: 320, channels: 2 })).toBe(true)
    expect(needsReencoding({ bitrateKbps: 32, channels: 2 })).toBe(true)
    expect(needsReencoding({ bitrateKbps: 128, channels: 1 })).toBe(true)
  })

  it('keeps a mono source already at or under the speech rate, since re-encoding only loses quality', () => {
    expect(needsReencoding({ bitrateKbps: 32, channels: 1 })).toBe(false)
    expect(needsReencoding({ bitrateKbps: 48, channels: 1 })).toBe(false)
  })
})
