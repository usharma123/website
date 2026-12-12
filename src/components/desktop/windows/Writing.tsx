'use client'

import { useState } from 'react'
import { formatDate } from '@/lib/format'
import { PostLink } from '../AppLink'
import { useDesktop } from '../context'
import { Icon } from '../icons'
import { Toolbar } from '../Window'

export default function Writing() {
  const { posts } = useDesktop()
  const [filter, setFilter] = useState('')
  const query = filter.trim().toLowerCase()
  const visible = posts.filter((p) =>
    [p.title, p.description, ...p.tags].some((field) =>
      field.toLowerCase().includes(query),
    ),
  )
  return (
    <div>
      <h1 className="sr-only">Writing</h1>
      <Toolbar>
        <input
          type="search"
          aria-label="Filter posts by title or topic"
          placeholder="Filter by title or topic…"
          className="bg-paper border-rule focus:border-accent min-h-9 min-w-0 flex-1 rounded border px-3 text-sm"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value)
            event.currentTarget.closest('.window-content')?.scrollTo(0, 0)
          }}
        />
        <span className="text-muted px-1 font-mono text-xs" role="status">
          {visible.length} {visible.length === 1 ? 'post' : 'posts'}
        </span>
      </Toolbar>
      <ol className="divide-rule mx-auto max-w-[760px] divide-y">
        {visible.map((post) => (
          <li key={post.slug}>
            <PostLink
              slug={post.slug}
              className="group hover:bg-accent-soft focus-visible:bg-accent-soft grid grid-cols-[24px_1fr] gap-x-3 px-5 py-4 outline-offset-[-3px] @lg:px-6"
            >
              <Icon name="page" size={24} />
              <span>
                <strong className="block text-[17px] leading-snug font-semibold group-hover:underline">
                  {post.title}
                </strong>
                <span className="text-muted mt-1 block text-[14.5px] leading-snug">
                  {post.description}
                </span>
                <span className="text-muted mt-2 block font-mono text-[12px]">
                  <time dateTime={post.pubDate}>
                    {formatDate(post.pubDate)}
                  </time>
                  {post.tags.length > 0 && (
                    <span className="text-accent">
                      {' '}
                      · {post.tags.slice(0, 3).join(' / ')}
                    </span>
                  )}
                </span>
              </span>
            </PostLink>
          </li>
        ))}
      </ol>
      {!visible.length && (
        <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
          <Icon name="notebook" size={44} />
          <p>No posts match that title or topic.</p>
          <button type="button" className="btn" onClick={() => setFilter('')}>
            Show all posts
          </button>
        </div>
      )}
    </div>
  )
}
