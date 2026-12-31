import { SectionHeading } from '@/components/storefront/SectionHeading'
import { cn } from '@/lib/utils'
import { formatLessonDays } from '@/lib/content/lessonDays'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { Locale } from '@/lib/locale/locale'
import type { Schedule } from '@/payload-types'

/** The standing timetable of lessons and prayers. A row not yet named in this language is left out. */
export function ScheduleSection({ schedule, dict, locale }: { schedule: Schedule; dict: Dictionary; locale: Locale }) {
  const lessons = (schedule.shiurim ?? []).filter((lesson) => lesson.title)
  const prayers = (schedule.prayers ?? []).filter((prayer) => prayer.name)
  if (lessons.length === 0 && prayers.length === 0) return null

  return (
    <section id="schedule" className="schedule-section">
      <div className="page-container">
        <SectionHeading eyebrow={dict.nav.beitRamhal} description={dict.home.visitIntroduction}>
          {dict.home.visitTitle}
        </SectionHeading>
        <div className={cn('schedule-plate', lessons.length > 0 && prayers.length > 0 && 'schedule-plate-both')}>
          {lessons.length > 0 ? (
            <div>
              <h3 className="type-heading schedule-group-title">{dict.home.shiurimTitle}</h3>
              <ul>
                {lessons.map((lesson) => (
                  <li key={lesson.id} className="schedule-row schedule-row-lesson">
                    <div className="schedule-lesson">
                      <p className="schedule-lesson-title">{lesson.title}</p>
                      {lesson.teacher ? <p className="schedule-teacher">{lesson.teacher}</p> : null}
                    </div>
                    <p className="schedule-days">{formatLessonDays(lesson.weekdays, locale)}</p>
                    <p className="schedule-time">{lesson.time}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {prayers.length > 0 ? (
            <div>
              <h3 className="type-heading schedule-group-title">{dict.home.prayersTitle}</h3>
              <ul>
                {prayers.map((prayer) => (
                  <li key={prayer.id} className="schedule-row">
                    <span>{prayer.name}</span>
                    <span className="schedule-time">{prayer.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
