import Link from 'next/link'

import { NewsStatusBadge } from './NewsStatusBadge.tsx'

import type { DashboardNewsItem } from '../../lib/admin/dashboardData.ts'

/** The homepage's news in the order visitors see it. An item is marked only when something about it needs a look. */
export function DashboardNews({ news }: { news: DashboardNewsItem[] }) {
  return (
    <section className="admin-card">
      <h2>
        הודעות ואירועים
        <a href="/" target="_blank" rel="noreferrer">
          צפייה בדף הבית
        </a>
      </h2>
      {news.length === 0 ? (
        <p className="dashboard__quiet">אין כרגע הודעות או אירועים.</p>
      ) : (
        <ul className="dashboard__news">
          {news.map((item) => (
            <li key={item.key}>
              <Link href={item.href} prefetch={false}>
                <span className="dashboard__news-picture">
                  {/* eslint-disable-next-line @next/next/no-img-element -- already resized by Payload */}
                  {item.pictureUrl && <img src={item.pictureUrl} alt="" />}
                </span>
                <span className="dashboard__news-text">
                  <strong>{item.title}</strong>
                  <span className="dashboard__quiet">
                    {item.kindLabel} · {item.date}
                  </span>
                  {item.status !== 'shown' && <NewsStatusBadge status={item.status} />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
