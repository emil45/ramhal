import { Headphones, Play } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { CoverImage } from '@/components/storefront/CoverImage'
import { HebrewToday } from '@/components/storefront/HebrewToday'
import { LessonCard } from '@/components/storefront/LessonCard'
import { NewsCarousel } from '@/components/storefront/NewsCarousel'
import { NewsPoster } from '@/components/storefront/NewsPoster'
import { ProductCard } from '@/components/storefront/ProductCard'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { PageImage } from '@/components/storefront/blocks/PageImage'
import { buttonVariants } from '@/components/ui/button'
import { getCatalogueBookBySlug, getCatalogueBooks } from '@/lib/books/booksData'
import { collectBookImages } from '@/lib/books/bookImages'
import { selectHomeBooks } from '@/lib/books/homeBooks'
import { getAnnouncements } from '@/lib/content/announcementsData'
import { getEvents } from '@/lib/content/eventsData'
import { splitFeaturedNews } from '@/lib/content/featuredNews'
import { buildNewsStream } from '@/lib/content/homeStream'
import { getPageBySlug } from '@/lib/content/pagesData'
import { getSchedule } from '@/lib/content/scheduleData'
import { getCourses } from '@/lib/courses/coursesData'
import { isLocale, LOCALE_CONFIG } from '@/lib/locale/locale'
import { bookPath, cataloguePath, coursesPath, localePath, recordingsPath } from '@/lib/locale/routes'

const HOME_BOOK_COUNT = 8
const HERO_BOOK_COUNT = 3
const HOME_LESSON_COUNT = 3

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const { currency, intlTag } = LOCALE_CONFIG[locale]
  const [books, announcements, events, schedule, place, rabbi, courses] = await Promise.all([
    getCatalogueBooks(locale),
    getAnnouncements(locale),
    getEvents(locale),
    getSchedule(locale),
    getPageBySlug('beit-ramhal', locale),
    getPageBySlug('rabbi-chriqui', locale),
    getCourses(locale),
  ])
  const featuredBooks = selectHomeBooks(
    books,
    locale,
    currency,
    courses.flatMap((course) => course.bookIds),
    HOME_BOOK_COUNT,
  )
  const heroBooks = await Promise.all(
    featuredBooks.slice(0, HERO_BOOK_COUNT).map(async (book) => {
      const detail = await getCatalogueBookBySlug(locale, book.urlSlug)
      const images = detail ? collectBookImages(detail.cover, detail.gallery) : []
      return { book, image: images.find((image) => image.filename?.includes('angle')) ?? images[0] }
    }),
  )
  const news = buildNewsStream(announcements, events)
  const { featured: featuredNews, rest: moreNews } = splitFeaturedNews(news)
  const studyHallImage = typeof place?.heroImage === 'object' ? place.heroImage : null
  const portrait = typeof rabbi?.heroImage === 'object' ? rabbi.heroImage : null

  const renderBookStage = (priority: boolean) =>
    heroBooks.length > 0 ? (
      <figure className="hero-library">
        <div className="hero-book-stage">
          {heroBooks.map(({ book, image }, index) => (
            <Link
              key={book.id}
              href={bookPath(locale, book.urlSlug)}
              className={`hero-book hero-book-${index + 1}`}
              aria-label={book.displayTitle}
            >
              {image ? (
                <PageImage
                  media={image}
                  alt={book.displayTitle}
                  fill
                  sizes="(min-width: 1024px) 300px, 40vw"
                  className="object-contain"
                  priority={priority}
                />
              ) : (
                <CoverImage
                  book={{ bookLanguage: book.bookLanguage, categorySlug: book.category?.slug }}
                  cover={typeof book.cover === 'object' ? book.cover : null}
                  title={book.displayTitle}
                  sizes="300px"
                  priority={priority}
                />
              )}
            </Link>
          ))}
        </div>
        <figcaption className="hero-library-caption">{dict.home.shelfCaption}</figcaption>
      </figure>
    ) : null
  const hallPhoto = studyHallImage ? (
    <figure className="hero-photo">
      <div className="plate">
        <div className="hero-photo-image">
          <PageImage
            media={studyHallImage}
            alt={dict.nav.beitRamhal}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        </div>
      </div>
      <figcaption className="photo-caption">{dict.home.placeEyebrow}</figcaption>
    </figure>
  ) : null

  return (
    <div>
      {news.length > 0 ? (
        <section id="news" className="home-news">
          <div className="page-container">
            <SectionHeading eyebrow={dict.home.updatesEyebrow}>{dict.home.updatesTitle}</SectionHeading>
            {featuredNews ? (
              <NewsPoster
                item={featuredNews}
                locale={locale}
                intlTag={intlTag}
                imageLabel={dict.home.viewAnnouncement}
              />
            ) : null}
            {moreNews.length > 0 ? (
              <NewsCarousel
                items={moreNews}
                locale={locale}
                intlTag={intlTag}
                imageLabel={dict.home.viewAnnouncement}
                label={dict.home.updatesTitle}
                previousLabel={dict.home.previousUpdate}
                nextLabel={dict.home.nextUpdate}
              />
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="home-hero">
        <div className="page-container home-hero-grid">
          <div className="home-hero-copy">
            <HebrewToday locale={locale} className="hero-date" />
            <p className="eyebrow">
              {dict.home.heroEyebrow} <span aria-hidden> / </span> {dict.home.since}
            </p>
            <h1 className="type-display home-title">
              {dict.home.heroTitle}{' '}
              <span className="home-title-secondary">{dict.home.heroSecondLine}</span>
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground md:text-xl">
              {dict.home.tagline}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href={cataloguePath(locale)} className={buttonVariants({ size: 'lg' })}>
                {dict.home.browseCatalogue}
              </Link>
              <Link href={coursesPath(locale)} className="text-link">
                <Play className="size-4" aria-hidden />
                {dict.nav.courses}
              </Link>
            </div>
          </div>
          {hallPhoto ?? renderBookStage(true)}
        </div>
      </section>

      {featuredBooks.length > 0 ? (
        <section className="page-container section-space">
          <SectionHeading
            eyebrow={dict.home.booksEyebrow}
            description={dict.home.booksIntroduction}
            action={
              <Link href={cataloguePath(locale)} className="text-link">
                {dict.home.viewAllBooks}
              </Link>
            }
          >
            {dict.home.fromCatalogueTitle}
          </SectionHeading>
          <div
            className="home-book-shelf"
            role="region"
            aria-label={dict.home.fromCatalogueTitle}
            tabIndex={0}
          >
            {featuredBooks.map((book) => (
              <ProductCard key={book.id} book={book} dict={dict} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      {courses.length > 0 ? (
        <section className="teaching-section section-space">
          <div className="page-container">
            <div className="teaching-intro">
              <div>
                <SectionHeading
                  eyebrow={dict.home.teachingEyebrow}
                  description={dict.home.teachingIntroduction}
                  action={
                    <div className="flex flex-col items-start gap-1">
                      <Link href={coursesPath(locale)} className="text-link">
                        {dict.home.allLessons}
                      </Link>
                      <Link href={recordingsPath(locale)} className="text-link">
                        <Headphones className="size-4" aria-hidden />
                        {dict.nav.recordings}
                      </Link>
                    </div>
                  }
                >
                  {dict.home.teachingTitle}
                </SectionHeading>
              </div>
              {portrait ? (
                <Link href={localePath(locale, '/rabbi-chriqui')} className="teaching-portrait">
                  <span className="plate">
                    <span className="teaching-portrait-image">
                      <PageImage media={portrait} alt="" fill sizes="200px" className="object-cover" />
                    </span>
                  </span>
                  <span className="teaching-portrait-name">{dict.home.rabbiName}</span>
                </Link>
              ) : null}
            </div>
            <div className="grid gap-7 md:grid-cols-3">
              {courses.slice(0, HOME_LESSON_COUNT).map((course) => (
                <LessonCard key={course.id} course={course} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {(schedule.shiurim?.length ?? 0) > 0 || (schedule.prayers?.length ?? 0) > 0 ? (
        <section id="schedule" className="schedule-section">
          <div className="page-container grid gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <p className="eyebrow">{dict.nav.beitRamhal}</p>
              <h2 className="type-title mt-3">{dict.home.visitTitle}</h2>
              <p className="mt-3 text-muted-foreground">{dict.home.visitIntroduction}</p>
            </div>
            <div className="schedule-plate grid gap-8 sm:grid-cols-2">
              {[
                {
                  title: dict.home.shiurimTitle,
                  items: (schedule.shiurim ?? []).map((item) => ({
                    title: `${item.title} · ${item.days}`,
                    time: item.time,
                  })),
                },
                {
                  title: dict.home.prayersTitle,
                  items: (schedule.prayers ?? []).map((item) => ({ title: item.name, time: item.time })),
                },
              ]
                .filter((group) => group.items.length > 0)
                .map((group) => (
                  <div key={group.title}>
                    <h3 className="type-subheading mb-2 text-teal-deep">{group.title}</h3>
                    <ul>
                      {group.items.map((item, index) => (
                        <li
                          key={index}
                          className="schedule-row"
                        >
                          <span>{item.title}</span>
                          <span className="schedule-time">{item.time}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="page-container section-space">
        <div className="place-feature">
          {hallPhoto ? renderBookStage(false) : null}
          <div className="place-feature-copy">
            <p className="eyebrow">{dict.home.placeEyebrow}</p>
            <h2 className="type-title mt-4">{dict.home.placeTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              {dict.home.placeIntroduction}
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              <Link href={localePath(locale, '/beit-ramhal')} className="text-link">
                {dict.home.discoverPlace}
              </Link>
              <Link href={localePath(locale, '/rabbi-chriqui')} className="text-link">
                {dict.home.meetRabbi}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
