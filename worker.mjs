// The Worker's entry: the site as the Cloudflare adapter builds it, with resized pictures kept in the cache and
// framed for shared links. Every answer travels encrypted, with the headers that protect it.
import site from './.open-next/worker.js'
import { isResizedImageRequest, serveResizedImage } from './src/lib/platform/resizedImageCache.ts'
import { frameSharePicture, requestedShareFit } from './src/lib/platform/sharePicture.ts'
import { redirectToHttps, withSecurityHeaders } from './src/lib/platform/secureTransport.ts'
import { withStoredPageHeaders } from './src/lib/platform/storedPageHeaders.ts'
import { refuseTooManySubmissions } from './src/lib/platform/submissionLimit.ts'

export * from './.open-next/worker.js'

async function answer(request, env, context) {
  const refusal = await refuseTooManySubmissions(request, env.SUBMISSION_LIMITER)
  if (refusal) return refusal
  if (!isResizedImageRequest(request)) return withStoredPageHeaders(await site.fetch(request, env, context))
  const shareFit = requestedShareFit(request)
  return serveResizedImage(request, {
    cache: caches.default,
    now: Date.now(),
    resize: async () => {
      const resized = await site.fetch(request, env, context)
      return shareFit ? frameSharePicture(resized, shareFit, env.IMAGES) : resized
    },
    waitUntil: (work) => context.waitUntil(work),
  })
}

const worker = {
  async fetch(request, env, context) {
    return redirectToHttps(request) ?? withSecurityHeaders(await answer(request, env, context))
  },
}

export default worker
