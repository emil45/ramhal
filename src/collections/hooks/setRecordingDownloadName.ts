import { CopyObjectCommand, S3Client } from '@aws-sdk/client-s3'

import { attachmentDisposition } from '../../lib/courses/downloadName.ts'
import { readMediaStorageSettings } from '../../lib/platform/mediaStorage.ts'

import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import type { Recording } from '../../payload-types.ts'

/**
 * Gives a lesson's file in the bucket the header that makes a browser save it
 * under the lesson's title (see downloadName.ts). The storage plugin uploads
 * without it, so the object is copied onto itself with the header added, once
 * after an upload and again when the title changes. Local disk needs nothing:
 * there the site and the file share an origin and the link's own `download` works.
 */
export const setRecordingDownloadName: CollectionAfterChangeHook<Recording> = async ({ doc, previousDoc, operation }) => {
  const storage = readMediaStorageSettings(process.env)
  if (storage?.access !== 'read-write' || !doc.filename) return doc
  const unchanged = operation === 'update' && previousDoc.filename === doc.filename && previousDoc.title === doc.title
  if (unchanged) return doc

  const key = [doc.prefix, doc._objectKey, doc.filename].filter(Boolean).join('/')
  const client = new S3Client({
    endpoint: storage.endpoint,
    region: storage.region,
    credentials: { accessKeyId: storage.accessKeyId, secretAccessKey: storage.secretAccessKey },
    forcePathStyle: true,
  })
  await client.send(
    new CopyObjectCommand({
      Bucket: storage.bucket,
      Key: key,
      CopySource: `${storage.bucket}/${key.split('/').map(encodeURIComponent).join('/')}`,
      MetadataDirective: 'REPLACE',
      ContentType: doc.mimeType ?? 'audio/mpeg',
      ContentDisposition: attachmentDisposition(doc.title),
    }),
  )
  return doc
}

/**
 * Adds setRecordingDownloadName as the last afterChange hook of Recordings. The
 * storage plugin uploads the file in an afterChange hook it appends to the
 * collection's own, so a hook declared on the collection runs before the file is
 * in the bucket and finds nothing to copy. Listed after the storage plugin in
 * payload.config.ts, this runs once the upload is done.
 */
export function appendRecordingDownloadName<SiteConfig extends { collections?: CollectionConfig[] }>(
  config: SiteConfig,
): SiteConfig {
  return {
    ...config,
    collections: (config.collections ?? []).map((collection) =>
      collection.slug === 'recordings'
        ? {
            ...collection,
            hooks: {
              ...collection.hooks,
              afterChange: [...(collection.hooks?.afterChange ?? []), setRecordingDownloadName],
            },
          }
        : collection,
    ),
  }
}
