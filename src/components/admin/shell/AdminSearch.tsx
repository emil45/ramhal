'use client'

import { Search } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { DestinationIcon } from './DestinationIcon.tsx'
import { useAdminSearch } from './useAdminSearch.ts'
import { SHORTEST_SEARCH } from '../../../lib/admin/adminSearch.ts'

import type { AdminNavigationGroup } from '../../../lib/admin/adminNavigation.ts'
import type { FormEvent } from 'react'

/** One search box for the whole admin: a customer, an order number, a book, a news item, or a page of the menu. */
export function AdminSearch({ navigation }: { navigation: AdminNavigationGroup[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const [text, setText] = useState('')
  const { sections, isSearching } = useAdminSearch(text)

  const typed = text.trim()
  const pages = typed ? navigation.flatMap((group) => group.destinations).filter(({ label }) => label.includes(typed)) : []
  const firstResult = pages[0]?.href ?? sections[0]?.results[0]?.href

  useEffect(() => {
    function openWithKeyboard(event: KeyboardEvent) {
      // `code`, not `key`: on a Hebrew keyboard the same key types ל.
      if (event.code !== 'KeyK' || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      if (!dialog.current?.open) dialog.current?.showModal()
    }
    window.addEventListener('keydown', openWithKeyboard)
    return () => window.removeEventListener('keydown', openWithKeyboard)
  }, [])

  // The menu stays mounted from page to page, so choosing a result has to close the search.
  useEffect(() => {
    dialog.current?.close()
  }, [pathname])

  function openFirstResult(event: FormEvent) {
    event.preventDefault()
    if (firstResult) router.push(firstResult)
  }

  return (
    <>
      <button type="button" className="admin-nav__search" onClick={() => dialog.current?.showModal()}>
        <Search aria-hidden className="admin-icon" />
        חיפוש
        <kbd dir="ltr">Ctrl K</kbd>
      </button>

      <dialog
        ref={dialog}
        className="admin-search"
        aria-label="חיפוש בכל המערכת"
        onClose={() => setText('')}
        // The dialog fills its own box, so a click that lands on the element itself is on the backdrop.
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div className="admin-search__box">
          <form className="admin-search__form" role="search" onSubmit={openFirstResult}>
            <Search aria-hidden className="admin-icon" />
            <input
              type="search"
              autoFocus
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="שם לקוח, מספר הזמנה, ספר, הודעה…"
              aria-label="חיפוש בכל המערכת"
            />
            <button type="button" className="admin-search__close" onClick={() => dialog.current?.close()}>
              סגירה
            </button>
          </form>

          <div className="admin-search__results" aria-live="polite">
            {pages.length > 0 && (
              <section>
                <h3>מעבר אל</h3>
                {pages.map(({ slug, label, href }) => (
                  <Link key={slug} href={href} prefetch={false}>
                    <DestinationIcon slug={slug} />
                    <strong>{label}</strong>
                  </Link>
                ))}
              </section>
            )}
            {sections.map(({ slug, label, results }) => (
              <section key={slug}>
                <h3>{label}</h3>
                {results.map((result) => (
                  <Link key={result.href} href={result.href} prefetch={false}>
                    <DestinationIcon slug={slug} />
                    <strong>{result.title}</strong>
                    <span>{result.detail}</span>
                  </Link>
                ))}
              </section>
            ))}
            {!firstResult && (
              <p>
                {typed.length < SHORTEST_SEARCH
                  ? 'מחפשים בהזמנות, בספרים, בהודעות, באירועים, בשיעורים ובעמודים.'
                  : isSearching
                    ? 'מחפש…'
                    : `לא נמצא דבר עבור ״${typed}״.`}
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
