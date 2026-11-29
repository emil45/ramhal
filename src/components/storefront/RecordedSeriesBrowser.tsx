'use client'

import { Headphones } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { Button } from '@/components/ui/button'
import { describeSeries } from '@/lib/courses/recordings'
import { recordedSeriesPath } from '@/lib/locale/routes'
import { cn } from '@/lib/utils'

import type { RecordingLanguage, RecordingTopic } from '@/lib/courses/recordingOptions'
import type { LanguageShelf, RecordedSeriesSummary } from '@/lib/courses/recordings'
import type { Locale } from '@/lib/locale/locale'

// The empty string is "every topic", as in the catalogue's own filters.
type TopicFilter = RecordingTopic | ''

/**
 * The series of one language at a time, the visitor's own first, so a listener
 * sees a few dozen courses instead of every course in both languages; a topic
 * narrows it further. The shelves arrive already ordered by shelveRecordedSeries.
 */
export function RecordedSeriesBrowser({ shelves, locale }: { shelves: readonly LanguageShelf[]; locale: Locale }) {
  const dict = getDictionary(locale).recordings
  const [language, setLanguage] = useState<RecordingLanguage | undefined>(shelves[0]?.language)
  const [topic, setTopic] = useState<TopicFilter>('')

  const shelf = shelves.find((entry) => entry.language === language) ?? shelves[0]
  if (!shelf) return null
  const seriesInShelf = shelf.groups.reduce((count, group) => count + group.series.length, 0)
  const visibleGroups = shelf.groups.filter((group) => topic === '' || group.topic === topic)

  function chooseLanguage(next: RecordingLanguage) {
    setLanguage(next)
    setTopic('')
  }

  return (
    <div className="page-container flex flex-col gap-6 pt-6 pb-12 sm:pt-8">
      {shelves.length > 1 ? (
        <div role="group" aria-label={dict.languagesLabel} className="grid grid-cols-2 gap-2 sm:flex">
          {shelves.map((option) => {
            const selected = option.language === shelf.language
            const count = option.groups.reduce((sum, group) => sum + group.series.length, 0)
            return (
              <Button
                key={option.language}
                variant="ghost"
                aria-pressed={selected}
                onClick={() => chooseLanguage(option.language)}
                className={cn(
                  'h-auto min-h-14 min-w-0 flex-col gap-0.5 border border-b-2 px-3 py-2 text-center leading-tight whitespace-normal sm:px-6',
                  selected
                    ? 'border-border border-b-teal bg-study-paper text-teal-deep hover:bg-study-paper hover:text-teal-deep'
                    : 'border-border bg-background text-foreground hover:bg-secondary hover:text-teal-deep',
                )}
              >
                <span className="text-base font-semibold">{dict.languageTitle[option.language]}</span>
                <span className="text-xs font-normal text-muted-foreground">{dict.seriesCount(count)}</span>
              </Button>
            )
          })}
        </div>
      ) : null}

      {shelf.groups.length > 1 ? (
        <div role="group" aria-label={dict.topicsLabel} className="recording-topic-filter">
          <TopicButton selected={topic === ''} onClick={() => setTopic('')} count={seriesInShelf}>
            {dict.allTopics}
          </TopicButton>
          {shelf.groups.map((group) => (
            <TopicButton
              key={group.topic}
              selected={topic === group.topic}
              onClick={() => setTopic(group.topic)}
              count={group.series.length}
            >
              {dict.topics[group.topic]}
            </TopicButton>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-10">
        {visibleGroups.map((group) => (
          <section key={group.topic} aria-labelledby={`recording-topic-${group.topic}`}>
            <h2 id={`recording-topic-${group.topic}`} className="type-heading mb-3">
              {dict.topics[group.topic]}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {group.series.map((series) => (
                <li key={series.id}>
                  <SeriesTile series={series} locale={locale} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function TopicButton({
  selected,
  onClick,
  count,
  children,
}: {
  selected: boolean
  onClick: () => void
  count: number
  children: string
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'shrink-0 border',
        selected
          ? 'border-teal bg-teal text-primary-foreground hover:bg-teal hover:text-primary-foreground'
          : 'border-border bg-background text-foreground hover:bg-secondary hover:text-teal-deep',
      )}
    >
      {children}
      <span className={cn('tabular-nums', selected ? 'opacity-80' : 'text-muted-foreground')}>{count}</span>
    </Button>
  )
}

function SeriesTile({ series, locale }: { series: RecordedSeriesSummary; locale: Locale }) {
  const dict = getDictionary(locale).recordings
  return (
    <Link href={recordedSeriesPath(locale, series.slug)} className="recording-series-tile">
      <span className="recording-series-title type-subheading" lang={series.language}>
        {series.title}
      </span>
      <span className="recording-series-meta">
        <Headphones className="hidden size-4 shrink-0 sm:block" aria-hidden />
        {describeSeries(series, dict)}
      </span>
    </Link>
  )
}
