import { MediaThumbnail } from './MediaThumbnail.tsx'
import { readNewsRow } from './readNewsRow.ts'

import type { DefaultServerCellComponentProps } from 'payload'

/** The picture column of the announcements and events lists. */
export async function NewsPictureCell(props: DefaultServerCellComponentProps) {
  const summary = await readNewsRow(props)
  return <MediaThumbnail className="news-thumbnail" mediaId={summary?.leadingPicture?.mediaId ?? null} />
}
