import { notFound } from 'next/navigation'

/**
 * Answers every address that no page can have (src/middleware.ts). One stored page for all of them, because
 * rendering each one anew reads the header and the footer from the database, and robots try new ones all day.
 */
export default function MissingPage() {
  notFound()
}
