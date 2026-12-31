import {
  BookOpen,
  CalendarDays,
  Clock,
  Coins,
  CreditCard,
  File,
  FileText,
  Headphones,
  House,
  Images,
  Megaphone,
  Mic,
  Newspaper,
  Package,
  PanelTop,
  Settings,
  Tags,
  Truck,
  Users,
  Video,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  orders: Package,
  books: BookOpen,
  categories: Tags,
  announcements: Megaphone,
  events: CalendarDays,
  schedule: Clock,
  series: Video,
  'recording-series': Headphones,
  recordings: Mic,
  pages: FileText,
  articles: Newspaper,
  media: Images,
  users: Users,
  paymentEvents: CreditCard,
  shippingRates: Truck,
  exchangeRates: Coins,
  homePage: House,
  siteHeader: PanelTop,
  siteSettings: Settings,
}

/** The picture of a collection or global in the menu and in search results. */
export function DestinationIcon({ slug }: { slug: string }) {
  const Icon = ICONS[slug] ?? File
  return <Icon aria-hidden className="admin-icon" />
}
