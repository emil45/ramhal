import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RamhalArticleLayout } from './RamhalArticleLayout'
import { RamhalSection } from './RamhalSection'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { shareCard } from '@/app/(frontend)/shareCard'
import { ArticleBodyBlock } from '@/components/storefront/blocks/ArticleBodyBlock'
import { isLocale } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { localePath } from '@/lib/locale/routes'
import { photographSharePicture } from '@/lib/platform/sharePicture'
import { groupPageSections } from '@/lib/content/pageSections'
import { getPageBySlug } from '@/lib/content/pagesData'
import { buildTableOfContents } from '@/lib/content/tableOfContents'

export async function generateMetadata({ params }: PageProps<'/[locale]/ramhal'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  const page = await getPageBySlug('ramhal', locale)
  if (!page) return {}

  const photograph = typeof page.heroImage === 'object' ? page.heroImage : null
  return {
    title: page.title ?? undefined,
    description: page.metaDescription ?? undefined,
    openGraph: shareCard(locale, photographSharePicture(photograph)),
    alternates: pageAddresses(locale, (target) => localePath(target, '/ramhal')),
  }
}

export default async function RamhalPage({ params }: PageProps<'/[locale]/ramhal'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const page = await getPageBySlug('ramhal', locale)
  if (!page) notFound()

  const dict = getDictionary(locale)
  const sections = groupPageSections(page.content ?? [])
  const [heroSection, ...articleSections] = sections[0]?.heading === null ? sections : [{ heading: null, body: [] }, ...sections]

  return (
    <RamhalArticleLayout
      contents={buildTableOfContents(articleSections)}
      contentsLabel={dict.pages.tableOfContents}
      eyebrow={page.eyebrow ?? ''}
      introduction={page.lead ?? ''}
      title={page.title ?? ''}
      heroContent={heroSection.body.map((block, index) => (
        <ArticleBodyBlock key={index} block={block as never} />
      ))}
    >
      {articleSections.map((section, index) => (
        <RamhalSection key={section.heading?.heading ?? index} first={index === 0} section={section} />
      ))}
    </RamhalArticleLayout>
  )
}
