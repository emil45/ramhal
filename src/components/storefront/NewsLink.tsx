import Link from 'next/link'

import type { ReactNode } from 'react'

type NewsLinkProps = {
  children: ReactNode
  className: string
  label?: string
  opensNewTab: boolean
  url: string
}

export function NewsLink({ children, className, label, opensNewTab, url }: NewsLinkProps) {
  if (opensNewTab) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    )
  }
  return (
    <Link href={url} className={className} aria-label={label}>
      {children}
    </Link>
  )
}

export function isOffSite(url: string): boolean {
  return /^https?:\/\//.test(url)
}
