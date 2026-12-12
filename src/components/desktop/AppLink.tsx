'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { specFor, type WinId } from './apps'
import { useDesktop } from './context'

type Props = {
  children: ReactNode
  className?: string
  label?: string
}

/** A normal click opens a window. Routed apps can also be bookmarked,
 * opened in a new tab, or reached without JavaScript. */
export function AppLink({
  app,
  children,
  className,
  label,
}: Props & { app: WinId }) {
  const { open, posts } = useDesktop()
  const { path } = specFor(app, posts, null)
  if (!path)
    return (
      <button
        type="button"
        aria-label={label}
        className={className}
        onClick={() => open(app)}
      >
        {children}
      </button>
    )

  return (
    <Link
      href={path}
      aria-label={label}
      className={className}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault()
        open(app)
      }}
    >
      {children}
    </Link>
  )
}

/** Posts also fetch their server-rendered reader content on navigation. */
export function PostLink({
  slug,
  children,
  className,
  label,
}: Props & { slug: string }) {
  const { openPost } = useDesktop()
  return (
    <Link
      href={`/blog/${slug}`}
      className={className}
      aria-label={label}
      scroll={false}
      onNavigate={(event) => {
        event.preventDefault()
        openPost(slug)
      }}
    >
      {children}
    </Link>
  )
}
