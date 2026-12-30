import { Card, CardContent } from '@/components/ui/card'

import type { Dictionary } from '@/app/(frontend)/dictionary'

/** Stands where a language that does not sell online yet would have its buying controls. */
export function OrderingClosedNotice({ dict, email }: { dict: Dictionary; email?: string | null }) {
  return (
    <Card size="sm" className="bg-paper-deep">
      <CardContent className="flex flex-col gap-1 text-sm">
        <p className="font-medium text-foreground">{dict.orderingClosed.title}</p>
        <p className="text-muted-foreground">{dict.orderingClosed.body}</p>
        {email ? (
          <a
            href={`mailto:${email}`}
            className="mt-1 inline-flex min-h-12 w-fit items-center font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
          >
            {dict.book.contactUs}
          </a>
        ) : null}
      </CardContent>
    </Card>
  )
}
