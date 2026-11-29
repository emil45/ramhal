import { describe, expect, it } from 'vitest'

import { appendRecordingDownloadName, setRecordingDownloadName } from './setRecordingDownloadName'

import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

const storageUpload: CollectionAfterChangeHook = ({ doc }) => doc

function configWith(collections: CollectionConfig[]): { collections: CollectionConfig[] } {
  return { collections }
}

describe('setting the download name of a recording', () => {
  it('runs after the hooks already on Recordings, so the storage plugin has uploaded the file first', () => {
    const config = appendRecordingDownloadName(
      configWith([{ slug: 'recordings', fields: [], hooks: { afterChange: [storageUpload] } }]),
    )
    expect(config.collections?.[0]?.hooks?.afterChange).toEqual([storageUpload, setRecordingDownloadName])
  })

  it('leaves every other collection alone', () => {
    const media = { slug: 'media', fields: [], hooks: { afterChange: [storageUpload] } }
    const config = appendRecordingDownloadName(configWith([media]))
    expect(config.collections?.[0]).toEqual(media)
  })
})
