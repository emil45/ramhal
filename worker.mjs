// The Worker's entry: the site as the Cloudflare adapter builds it, with resized pictures kept in the cache.
import site from './.open-next/worker.js'
import { isResizedImageRequest, serveResizedImage } from './src/lib/platform/resizedImageCache.ts'
import { withStoredPageHeaders } from './src/lib/platform/storedPageHeaders.ts'

export * from './.open-next/worker.js'

const worker = {
  async fetch(request, env, context) {
    if (!isResizedImageRequest(request)) return withStoredPageHeaders(await site.fetch(request, env, context))
    return serveResizedImage(request, {
      cache: caches.default,
      now: Date.now(),
      resize: () => site.fetch(request, env, context),
      waitUntil: (work) => context.waitUntil(work),
    })
  },
}

export default worker
