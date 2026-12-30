import { buildRobots } from '@/lib/locale/sitemap'
import { readServerUrl } from '@/lib/platform/serverUrl'

import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(readServerUrl())
}
