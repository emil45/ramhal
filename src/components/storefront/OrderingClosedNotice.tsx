import Link from 'next/link'

import { Card, CardContent } from '@/components/ui/card'
import { contactPath } from '@/lib/locale/routes'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { Locale } from '@/lib/locale/locale'

/** Stands where a language that does not sell online yet would have its buying controls. */
export function OrderingClosedNotice({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <Card size="sm" className="bg-paper-deep">
      <CardContent className="flex flex-col gap-1 text-sm">
        <p className="font-medium text-foreground">{dict.orderingClosed.title}</p>
        <p className="text-muted-foreground">{dict.orderingClosed.body}</p>
        <Link
          href={contactPath(locale)}
          className="mt-1 inline-flex min-h-12 w-fit items-center font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
        >
          {dict.nav.contact}
        </Link>
      </CardContent>
    </Card>
  )
}
