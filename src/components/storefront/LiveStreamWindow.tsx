'use client'

import { X } from 'lucide-react'
import { useSelectedLayoutSegments } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { LIVE_STREAM_PATH, readLiveStreamAnswer } from '@/lib/courses/liveStream'
import { isPurchaseSection } from '@/lib/locale/routes'

import type { LiveStream } from '@/lib/courses/liveStream'

const ASK_AGAIN_MILLISECONDS = 120_000

const CLOSED_STREAM_KEY = 'closed-live-stream'

function readClosedStream(): string | null {
  try {
    return localStorage.getItem(CLOSED_STREAM_KEY)
  } catch {
    // Some browsers refuse storage altogether; the window then opens again on the next visit.
    return null
  }
}

/** Undefined when the site could not find out, which says nothing about the stream being watched. */
async function askForLiveStream(): Promise<LiveStream | null | undefined> {
  try {
    const response = await fetch(LIVE_STREAM_PATH, { cache: 'no-store' })
    return response.ok ? readLiveStreamAnswer(await response.json()) : undefined
  } catch {
    // The visitor's connection dropped; the next round asks again.
    return undefined
  }
}

/** The stream on the air now, asked for again only while the visitor is looking at the page. */
function useLiveStream(isWanted: boolean): LiveStream | null {
  const [stream, setStream] = useState<LiveStream | null>(null)

  useEffect(() => {
    if (!isWanted) return
    let isCurrent = true

    async function refresh() {
      if (document.visibilityState !== 'visible') return
      const answer = await askForLiveStream()
      if (!isCurrent || answer === undefined) return
      // The same stream keeps its object, so that a changed title does not disturb the player.
      setStream((shown) => (shown?.videoId === answer?.videoId ? shown : answer))
    }

    void refresh()
    const timer = setInterval(refresh, ASK_AGAIN_MILLISECONDS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      isCurrent = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [isWanted])

  return stream
}

type LiveStreamWindowProps = {
  closeLabel: string
  liveLabel: string
}

/**
 * A small window in the corner that opens by itself while the institute is live
 * on YouTube. It starts without sound because browsers refuse to start a video
 * with it. Once closed, it stays closed until the next stream.
 */
export function LiveStreamWindow({ closeLabel, liveLabel }: LiveStreamWindowProps) {
  const [section] = useSelectedLayoutSegments()
  const isWanted = !isPurchaseSection(section)
  const stream = useLiveStream(isWanted)
  const [closedNow, setClosedNow] = useState<string | null>(null)

  if (!isWanted || !stream) return null
  const { title, videoId } = stream
  if (videoId === closedNow || videoId === readClosedStream()) return null

  function close() {
    // Hidden first: a browser that refuses storage still closes it for this page.
    setClosedNow(videoId)
    localStorage.setItem(CLOSED_STREAM_KEY, videoId)
  }

  return (
    <aside className="live-stream-window" aria-label={`${liveLabel}: ${title}`}>
      <div className="flex items-center gap-2 ps-3">
        <span className="live-stream-mark">{liveLabel}</span>
        <p className="min-w-0 flex-1 truncate text-sm font-medium" dir="auto">
          {title}
        </p>
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={close}>
          <X aria-hidden />
        </Button>
      </div>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="live-stream-player"
      />
    </aside>
  )
}
