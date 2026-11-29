'use client'

import { Download, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { Button } from '@/components/ui/button'
import { DirectionProvider } from '@/components/ui/direction'
import { Slider } from '@/components/ui/slider'
import { downloadFileName } from '@/lib/courses/downloadName'
import { nextPlaybackRate, rememberedPositionKey, resumePosition, SKIP_SECONDS, skipTo } from '@/lib/courses/playback'
import { formatClock } from '@/lib/courses/recordings'

import type { RecordingLanguage } from '@/lib/courses/recordingOptions'
import type { RecordedLesson } from '@/lib/courses/recordings'
import type { Locale } from '@/lib/locale/locale'

// Writing the position on every timeupdate (several a second) is wasted work;
// losing a few seconds of place on a crash is not.
const REMEMBER_EVERY_SECONDS = 5

// The browser's storage can be switched off (blocked cookies, some private
// modes), and then even reading it throws. Remembering the place is a comfort,
// never a requirement, so the player carries on without it.
function readRememberedPosition(lessonId: number): number | null {
  try {
    const stored = window.localStorage.getItem(rememberedPositionKey(lessonId))
    return stored === null ? null : Number(stored)
  } catch {
    return null
  }
}

function writeRememberedPosition(lessonId: number, seconds: number | null): void {
  try {
    const key = rememberedPositionKey(lessonId)
    if (seconds === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, String(Math.floor(seconds)))
  } catch {
    // See readRememberedPosition: without storage, the place is simply not kept.
  }
}

// The phone's lock screen shows this as the track playing.
function showOnLockScreen(metadata: MediaMetadataInit): void {
  navigator.mediaSession.metadata = new MediaMetadata(metadata)
}

function rateLabel(rate: number): string {
  return `${rate}×`
}

export function RecordingPlayer({
  lessonLanguage,
  lessons,
  locale,
  seriesTitle,
}: {
  /** The language the lessons are recorded in, which may differ from the site's. */
  lessonLanguage: RecordingLanguage
  lessons: readonly RecordedLesson[]
  locale: Locale
  seriesTitle: string
}) {
  const { player: labels, teacher } = getDictionary(locale).recordings
  const audioRef = useRef<HTMLAudioElement>(null)
  const lastRememberedAt = useRef(0)
  const resumeOnLoad = useRef(false)
  const [currentIndex, setCurrentIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(Number.NaN)
  const [rate, setRate] = useState(1)

  const current = currentIndex === null ? null : (lessons[currentIndex] ?? null)
  const hasPrevious = currentIndex !== null && currentIndex > 0
  const hasNext = currentIndex !== null && currentIndex < lessons.length - 1

  // Called from the click itself: phones only allow sound to start inside the
  // listener's own gesture, so the source is set and played here, not after a render.
  function playLesson(index: number) {
    const audio = audioRef.current
    const lesson = lessons[index]
    if (!audio || !lesson) return
    if (index !== currentIndex) {
      audio.src = lesson.url
      audio.defaultPlaybackRate = rate
      audio.playbackRate = rate
      resumeOnLoad.current = true
      lastRememberedAt.current = 0
      setCurrentIndex(index)
      setCurrentTime(0)
      setDuration(lesson.durationSeconds ?? Number.NaN)
    }
    audio.play().catch(() => setIsPlaying(false))
  }

  function togglePlay() {
    const audio = audioRef.current
    if (!audio || currentIndex === null) return
    if (audio.paused) audio.play().catch(() => setIsPlaying(false))
    else audio.pause()
  }

  function seek(seconds: number) {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = seconds
    setCurrentTime(seconds)
  }

  function skip(by: number) {
    const audio = audioRef.current
    if (audio) seek(skipTo(audio.currentTime, by, audio.duration))
  }

  function changeRate() {
    const next = nextPlaybackRate(rate)
    setRate(next)
    const audio = audioRef.current
    if (!audio) return
    audio.defaultPlaybackRate = next
    audio.playbackRate = next
  }

  function handleLoadedMetadata() {
    const audio = audioRef.current
    if (!audio || !current) return
    setDuration(audio.duration)
    if (!resumeOnLoad.current) return
    resumeOnLoad.current = false
    const position = resumePosition(readRememberedPosition(current.id), audio.duration)
    if (position > 0) seek(position)
  }

  function handleTimeUpdate() {
    const audio = audioRef.current
    if (!audio || !current) return
    setCurrentTime(audio.currentTime)
    if (Math.abs(audio.currentTime - lastRememberedAt.current) >= REMEMBER_EVERY_SECONDS) {
      lastRememberedAt.current = audio.currentTime
      writeRememberedPosition(current.id, audio.currentTime)
    }
  }

  function handleEnded() {
    if (current) writeRememberedPosition(current.id, null)
    if (hasNext && currentIndex !== null) playLesson(currentIndex + 1)
  }

  // The lock screen and headphone buttons of a phone: the lesson's name, and the
  // same controls as the bar, so a long lecture can be followed with the screen off.
  const handleMediaAction = useEffectEvent((action: MediaSessionAction, details: MediaSessionActionDetails) => {
    if (action === 'play' || action === 'pause') togglePlay()
    else if (action === 'seekbackward') skip(-SKIP_SECONDS)
    else if (action === 'seekforward') skip(SKIP_SECONDS)
    else if (action === 'seekto' && typeof details.seekTime === 'number') seek(details.seekTime)
    else if (action === 'previoustrack' && hasPrevious && currentIndex !== null) playLesson(currentIndex - 1)
    else if (action === 'nexttrack' && hasNext && currentIndex !== null) playLesson(currentIndex + 1)
  })

  useEffect(() => {
    if (!current || !('mediaSession' in navigator)) return
    showOnLockScreen({ title: current.title, artist: teacher, album: seriesTitle })
    const actions: MediaSessionAction[] = ['play', 'pause', 'seekbackward', 'seekforward', 'seekto', 'previoustrack', 'nexttrack']
    for (const action of actions) {
      navigator.mediaSession.setActionHandler(action, (details) => handleMediaAction(action, details))
    }
    return () => {
      for (const action of actions) navigator.mediaSession.setActionHandler(action, null)
    }
  }, [current, seriesTitle, teacher])

  const knownDuration = Number.isFinite(duration) ? duration : null

  return (
    <div>
      <h2 className="sr-only">{labels.lessons}</h2>
      <ol className="recording-list">
        {lessons.map((lesson, index) => {
          const isCurrent = index === currentIndex
          return (
            <li key={lesson.id} className="recording-list-item">
              <Button
                variant="ghost"
                className="recording-row"
                aria-current={isCurrent ? 'true' : undefined}
                aria-label={labels.playLesson(lesson.title)}
                onClick={() => (isCurrent ? togglePlay() : playLesson(index))}
              >
                <span className="recording-row-marker" aria-hidden>
                  {isCurrent && isPlaying ? <Pause className="size-4" fill="currentColor" /> : null}
                  {isCurrent && !isPlaying ? <Play className="size-4" fill="currentColor" /> : null}
                  {isCurrent ? null : <span className="recording-row-number">{index + 1}</span>}
                </span>
                <span className="recording-row-title" lang={lessonLanguage}>
                  {lesson.title}
                </span>
                {lesson.durationSeconds ? (
                  <span className="recording-row-duration">{formatClock(lesson.durationSeconds)}</span>
                ) : null}
              </Button>
              <a
                href={lesson.url}
                download={downloadFileName(lesson.title)}
                className="recording-row-download"
                aria-label={`${labels.download}: ${lesson.title}`}
                title={labels.download}
              >
                <Download className="size-5" aria-hidden />
              </a>
            </li>
          )
        })}
      </ol>

      {/* Keeps the end of the list clear of the bar fixed over it. */}
      {current ? <div className="recording-bar-spacer" aria-hidden /> : null}

      <section className="recording-bar" aria-label={labels.region} hidden={!current}>
        <div className="page-container recording-bar-inner">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">{labels.nowPlaying}</p>
              <p className="recording-bar-title" lang={lessonLanguage}>
                {current?.title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button variant="ghost" size="sm" onClick={changeRate} aria-label={labels.speed(rateLabel(rate))}>
                <span className="tabular-nums">{rateLabel(rate)}</span>
              </Button>
              {current ? (
                <a
                  href={current.url}
                  download={downloadFileName(current.title)}
                  className="grid size-10 place-items-center rounded-md text-teal hover:bg-muted"
                  aria-label={labels.download}
                  title={labels.download}
                >
                  <Download className="size-5" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>

          {/* Playback controls and the timeline keep the left-to-right direction of a
              tape on every site, as players in Hebrew do; only the words turn. */}
          <DirectionProvider direction="ltr">
            <div dir="ltr" className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="recording-bar-time">{formatClock(currentTime)}</span>
                <Slider
                  value={currentTime}
                  min={0}
                  max={knownDuration ?? 0}
                  step={1}
                  disabled={knownDuration === null}
                  onValueChange={seek}
                  thumbLabel={labels.position}
                  getAriaValueText={(_formatted, value) =>
                    labels.positionText(formatClock(value), knownDuration === null ? '' : formatClock(knownDuration))
                  }
                />
                <span className="recording-bar-time">{knownDuration === null ? '' : formatClock(knownDuration)}</span>
              </div>

              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={!hasPrevious}
                  onClick={() => currentIndex !== null && playLesson(currentIndex - 1)}
                  aria-label={labels.previous}
                >
                  <SkipBack aria-hidden />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => skip(-SKIP_SECONDS)} aria-label={labels.back}>
                  <RotateCcw aria-hidden />
                </Button>
                <Button className="recording-bar-play" onClick={togglePlay} aria-label={isPlaying ? labels.pause : labels.play}>
                  {isPlaying ? <Pause fill="currentColor" aria-hidden /> : <Play fill="currentColor" aria-hidden />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => skip(SKIP_SECONDS)} aria-label={labels.forward}>
                  <RotateCw aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={!hasNext}
                  onClick={() => currentIndex !== null && playLesson(currentIndex + 1)}
                  aria-label={labels.next}
                >
                  <SkipForward aria-hidden />
                </Button>
              </div>
            </div>
          </DirectionProvider>
        </div>
      </section>

      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
      />
    </div>
  )
}
