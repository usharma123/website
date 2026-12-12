'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import type { PostMeta } from '@/lib/posts'
import { formatDate } from '@/lib/format'
import { AppLink } from '../AppLink'
import CopyButton from '../CopyButton'
import { useDesktop } from '../context'
import { Toolbar } from '../Window'

/** The reader window's body. The article itself comes from the post route. */
export default function Post({
  slug,
  loading,
  children,
}: {
  slug: string | null
  loading: boolean
  children: ReactNode
}) {
  const reader = useRef<HTMLDivElement>(null)
  useEffect(() => {
    reader.current?.closest('.window-content')?.scrollTo(0, 0)
  }, [slug])
  return (
    <div ref={reader} className="min-h-full">
      <Toolbar>
        <AppLink
          app="writing"
          className="mr-auto py-1 font-semibold hover:underline"
        >
          ← All writing
        </AppLink>
        {slug && (
          <CopyButton key={slug} path={`/blog/${slug}`} label="Copy link" />
        )}
      </Toolbar>
      {loading && (
        <p
          className="text-muted p-10 text-center font-mono text-sm"
          role="status"
        >
          Opening post…
        </p>
      )}
      <div hidden={loading}>{children}</div>
    </div>
  )
}

/** Rendered by the post route: tells the desktop which post is loaded. */
export function PostMount({ slug }: { slug: string }) {
  const { mountPost } = useDesktop()
  useEffect(() => mountPost(slug), [mountPost, slug])
  return null
}

export function PostHeader({ meta }: { meta: PostMeta }) {
  return (
    <header className="border-rule mb-8 border-b-[1.5px] border-dashed pb-6">
      <p className="text-muted font-mono text-[12px]">
        <time dateTime={meta.pubDate}>{formatDate(meta.pubDate)}</time>
        {meta.tags.length ? <> · {meta.tags.join(', ')}</> : null}
      </p>
      <h1 className="mt-2 text-[32px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">
        {meta.title}
      </h1>
      <p className="text-muted mt-3 text-[17px] leading-snug">
        {meta.description}
      </p>
    </header>
  )
}
