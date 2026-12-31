import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { notFound } from 'next/navigation'

import { SectionHeading } from '@/components/storefront/SectionHeading'
import { buttonVariants } from '@/components/ui/button'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { contactPhones } from '@/lib/content/contactPhones'
import { formatPhone } from '@/lib/content/formatPhone'
import { googleMapsHref, wazeHref } from '@/lib/content/mapLinks'
import { organizationData, scriptJson } from '@/lib/content/organizationData'
import { phoneHref } from '@/lib/content/phoneHref'
import { getSiteHeader } from '@/lib/content/siteHeaderData'
import { getContactDetails, getSocialLinks } from '@/lib/content/siteSettingsData'
import { isLocale } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { contactPath, localePath } from '@/lib/locale/routes'
import { readServerUrl } from '@/lib/platform/serverUrl'

import type { LucideIcon } from 'lucide-react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const CONTENT = {
  he: {
    title: 'צור קשר',
    metadataDescription: 'טלפון, דוא״ל, כתובת ושעות פתיחה של מכון רמח״ל, רחוב הרב רפאל קצנלבוגן בירושלים.',
    lead: 'לשאלות על ספרים, הזמנות ושיעורים, או כדי לבקר במכון.',
    phoneTitle: 'טלפון',
    phoneHours: 'מענה טלפוני',
    whatsApp: 'ווטסאפ',
    whatsAppAction: 'שליחת הודעה בווטסאפ למספר',
    visitTitle: 'ביקור במכון',
    openingHours: 'שעות פתיחה',
    emailTitle: 'דוא״ל',
    emailNote: 'אפשר לכתוב לנו בכל עת.',
  },
  en: {
    title: 'Contact us',
    metadataDescription: 'Phone, email, address and opening hours of Machon Ramhal, Katzenelbogen Street, Jerusalem.',
    lead: 'For questions about books, orders and lessons, or to visit the institute.',
    phoneTitle: 'Phone',
    phoneHours: 'Phone hours',
    whatsApp: 'WhatsApp',
    whatsAppAction: 'Message us on WhatsApp at',
    visitTitle: 'Visit us',
    openingHours: 'Opening hours',
    emailTitle: 'Email',
    emailNote: 'You can write to us at any time.',
  },
  fr: {
    title: 'Nous contacter',
    metadataDescription: 'Téléphone, courriel, adresse et horaires d’ouverture de l’Institut Ramhal, rue Katzenelbogen à Jérusalem.',
    lead: 'Pour toute question sur les livres, les commandes et les cours, ou pour visiter l’institut.',
    phoneTitle: 'Téléphone',
    phoneHours: 'Permanence téléphonique',
    whatsApp: 'WhatsApp',
    whatsAppAction: 'Nous écrire sur WhatsApp au',
    visitTitle: 'Nous rendre visite',
    openingHours: 'Horaires d’ouverture',
    emailTitle: 'Courriel',
    emailNote: 'Vous pouvez nous écrire à tout moment.',
  },
} as const

const LARGE_LINK =
  'inline-flex min-h-12 w-fit items-center text-xl font-medium text-teal underline decoration-teal/40 underline-offset-4 hover:text-teal-deep'

function ContactPanel({ children, icon: Icon, title }: { children: ReactNode; icon: LucideIcon; title: string }) {
  return (
    <section className="flex flex-col items-start gap-4 bg-card px-6 py-8 lg:px-8 lg:py-10">
      <span className="flex size-11 items-center justify-center rounded-full border border-gold/60 bg-paper-deep text-teal-deep">
        <Icon aria-hidden className="size-5" />
      </span>
      <h2 className="type-heading">{title}</h2>
      {children}
    </section>
  )
}

/** Hours as an editor typed them, one line for each line. */
function Hours({ hours, label }: { hours: string; label: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gold-ink">{label}</h3>
      <p className="mt-1 leading-relaxed whitespace-pre-line">{hours}</p>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  return {
    title: CONTENT[locale].title,
    description: CONTENT[locale].metadataDescription,
    alternates: pageAddresses(locale, contactPath),
  }
}

export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const content = CONTENT[locale]
  const [contact, socialLinks, { logo }] = await Promise.all([
    getContactDetails(locale),
    getSocialLinks(locale),
    getSiteHeader(locale),
  ])
  const phones = contactPhones(contact)
  const serverUrl = readServerUrl()
  const organization = organizationData({
    address: contact.address,
    email: contact.email,
    logoUrl: new URL(logo.src, serverUrl).href,
    name: getDictionary(locale).nav.home,
    phones: phones.map((phone) => phone.number),
    socialUrls: socialLinks.map((link) => link.url),
    url: new URL(localePath(locale, '/'), serverUrl).href,
  })

  return (
    <article className="page-container py-12 lg:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(organization) }} />
      <SectionHeading as="h1" description={content.lead}>
        {content.title}
      </SectionHeading>

      <div className="grid gap-px border border-border bg-border lg:grid-cols-3">
        {phones.length > 0 ? (
          <ContactPanel icon={Phone} title={content.phoneTitle}>
            <ul className="flex flex-col gap-2">
              {phones.map(({ number, whatsAppUrl }) => (
                <li key={number} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a href={phoneHref(number)} dir="ltr" className={LARGE_LINK}>
                    {formatPhone(number)}
                  </a>
                  {whatsAppUrl ? (
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${content.whatsAppAction} ${formatPhone(number)}`}
                      className={buttonVariants({ variant: 'outline' })}
                    >
                      <MessageCircle aria-hidden className="size-4" />
                      {content.whatsApp}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            {contact.phoneHours ? <Hours hours={contact.phoneHours} label={content.phoneHours} /> : null}
          </ContactPanel>
        ) : null}

        {contact.address ? (
          <ContactPanel icon={MapPin} title={content.visitTitle}>
            <address className="text-xl leading-relaxed not-italic">{contact.address}</address>
            <div className="flex flex-wrap gap-3">
              <a
                href={googleMapsHref(contact.address)}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline' })}
              >
                Google Maps
                <ExternalLink aria-hidden className="size-4" />
              </a>
              <a
                href={wazeHref(contact.address)}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline' })}
              >
                Waze
                <ExternalLink aria-hidden className="size-4" />
              </a>
            </div>
            {contact.openingHours ? <Hours hours={contact.openingHours} label={content.openingHours} /> : null}
          </ContactPanel>
        ) : null}

        {contact.email ? (
          <ContactPanel icon={Mail} title={content.emailTitle}>
            <a href={`mailto:${contact.email}`} dir="ltr" className={LARGE_LINK}>
              {contact.email}
            </a>
            <p className="leading-relaxed text-muted-foreground">{content.emailNote}</p>
          </ContactPanel>
        ) : null}
      </div>
    </article>
  )
}
