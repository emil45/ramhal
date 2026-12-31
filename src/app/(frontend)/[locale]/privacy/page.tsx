import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SectionHeading } from '@/components/storefront/SectionHeading'
import { isLocale } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { localePath } from '@/lib/locale/routes'

const CONTENT = {
  he: {
    title: 'מדיניות פרטיות',
    metadataDescription: 'מדיניות הפרטיות של מכון רמח״ל: אילו נתונים נאספים, לשם מה, ומי יכול לפנות בשאלות.',
    paragraphs: [
      'מכון רמח״ל אוסף מידע אישי רק כשהוא דרוש להפעלת האתר.',
      'בעת הזמנה: שם, דוא״ל, טלפון וכתובת משלוח — לשם עיבוד ומשלוח ההזמנה בלבד. פרטי תשלום מוזנים ישירות בעמוד המאובטח של ספק הסליקה ואינם עוברים דרך שרתי האתר.',
      'עגלת קניות: קובץ עוגייה טכני בדפדפן שלכם שומר את הספרים שבעגלה בין ביקורים. אין באתר כלי מעקב או ניתוח פרסומי.',
      'שידור חי: כשהמכון משדר בשידור חי, נפתח באתר חלון קטן שמנגן את השידור ישירות מ־YouTube, ולכן YouTube מקבלת את כתובת הרשת ואת פרטי הדפדפן שלכם.',
      'בעמוד התשלום: שירות Turnstile של Cloudflare בודק שההזמנה נשלחת בידי אדם ולא בידי תוכנה. לשם כך הוא מקבל נתונים טכניים על הדפדפן, כמו כתובת ה־IP.',
      'התחברות מנהלים: הכניסה לממשק הניהול מתבצעת דרך התחברות עם Google, המשתפת עם האתר את כתובת הדוא״ל של המנהל המחובר בלבד, לצורך זיהוי.',
      'לשאלות בנוגע לפרטיות ניתן לפנות אל המכון בפרטי הקשר המופיעים בתחתית האתר.',
    ],
  },
  en: {
    title: 'Privacy policy',
    metadataDescription: 'Machon Ramhal’s privacy policy: what data is collected, why, and who to contact with questions.',
    paragraphs: [
      'Machon Ramhal collects personal information only where it is needed to run the site.',
      'When placing an order: name, email, phone and shipping address — used solely to process and deliver the order. Payment details are entered directly on the payment provider’s own secure page and never pass through the site’s servers.',
      'Shopping cart: a technical cookie in your browser keeps the books in your cart between visits. The site uses no advertising or analytics tracking.',
      'Live streams: while the institute is live, a small window on the site plays the stream directly from YouTube, which therefore receives your network address and browser details.',
      'At checkout: Cloudflare’s Turnstile service checks that a person, not a program, is placing the order. To do so it receives technical details about the browser, such as the IP address.',
      'Admin sign-in: access to the admin panel uses Google sign-in, which shares only the signed-in administrator’s email address with the site, for identification.',
      'For questions about privacy, contact the institute using the details in the site footer.',
    ],
  },
  fr: {
    title: 'Politique de confidentialité',
    metadataDescription: 'La politique de confidentialité de l’Institut Ramhal : quelles données sont collectées, pourquoi, et qui contacter.',
    paragraphs: [
      'L’Institut Ramhal ne collecte des informations personnelles que lorsque cela est nécessaire au fonctionnement du site.',
      'Lors d’une commande : nom, e-mail, téléphone et adresse de livraison — utilisés uniquement pour traiter et livrer la commande. Les informations de paiement sont saisies directement sur la page sécurisée du prestataire de paiement et ne transitent jamais par les serveurs du site.',
      'Panier : un cookie technique conserve dans votre navigateur les livres de votre panier entre les visites. Le site n’utilise aucun outil de suivi publicitaire ou analytique.',
      'Direct : lorsque l’institut diffuse en direct, une petite fenêtre du site lit la vidéo depuis YouTube, qui reçoit alors votre adresse réseau et les informations de votre navigateur.',
      'Au moment du paiement : le service Turnstile de Cloudflare vérifie que la commande est passée par une personne et non par un programme. Il reçoit pour cela des données techniques sur le navigateur, comme l’adresse IP.',
      'Connexion administrateur : l’accès à l’interface d’administration se fait via la connexion Google, qui ne partage avec le site que l’adresse e-mail de l’administrateur connecté, à des fins d’identification.',
      'Pour toute question relative à la confidentialité, contactez l’institut aux coordonnées indiquées en bas de page.',
    ],
  },
} as const

export async function generateMetadata({ params }: PageProps<'/[locale]/privacy'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  return {
    title: CONTENT[locale].title,
    description: CONTENT[locale].metadataDescription,
    alternates: pageAddresses(locale, (target) => localePath(target, '/privacy')),
  }
}

export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacy'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const content = CONTENT[locale]

  return (
    <article className="page-container max-w-3xl py-14 lg:py-16">
      <SectionHeading as="h1">{content.title}</SectionHeading>
      <div className="type-prose flex flex-col gap-5 text-lg">
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
