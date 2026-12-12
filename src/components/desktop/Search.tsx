'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import PROJECTS from '@/data/projects'
import { PROFILE } from '@/data/resume'
import { formatDate } from '@/lib/format'
import { APPS, DESKTOP_APPS, GAMES } from './apps'
import { useDesktop } from './context'
import { Icon, type IconName } from './icons'
import { search } from './searchRanking'

type Result = {
  key: string
  group: 'Apps' | 'Projects' | 'Writing' | 'Actions'
  title: string
  detail?: string
  icon: IconName
  /** Extra text to match against, beyond the title. */
  keywords?: string
  run: () => void
}

export default function Search({ onClose }: { onClose: () => void }) {
  const { open, openProject, openPost, openWallpapers, posts } = useDesktop()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  // A native modal dialog traps focus and inerts the desktop behind it.
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (!el.open) el.showModal()
    input.current?.focus()
    // Clicks on the backdrop land on the dialog element itself.
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === el) onClose()
    }
    el.addEventListener('click', onBackdrop)
    return () => {
      el.removeEventListener('click', onBackdrop)
      el.close()
    }
  }, [onClose])

  const all = useMemo<Result[]>(
    () => [
      ...[...DESKTOP_APPS, ...GAMES, 'trash' as const].map((id) => ({
        key: `app:${id}`,
        group: 'Apps' as const,
        title: APPS[id].label ?? APPS[id].title,
        keywords: `${id} ${APPS[id].path ?? ''} ${id === 'readme' ? 'about me Utsav Sharma' : ''}`,
        icon: APPS[id].icon,
        run: () => open(id),
      })),
      ...PROJECTS.map((p) => ({
        key: `project:${p.slug}`,
        group: 'Projects' as const,
        title: p.name,
        detail: p.description,
        icon: p.icon ?? ('box' as const),
        keywords: p.kind,
        run: () => openProject(p.slug),
      })),
      ...posts.map((p) => ({
        key: `post:${p.slug}`,
        group: 'Writing' as const,
        title: p.title,
        detail: formatDate(p.pubDate),
        icon: 'page' as const,
        keywords: `${p.description} ${p.tags.join(' ')}`,
        run: () => openPost(p.slug),
      })),
      {
        key: 'copy-email',
        group: 'Actions',
        title: 'Copy email address',
        detail: PROFILE.email,
        icon: 'mail',
        keywords: 'contact reach hire',
        run: async () => {
          try {
            await navigator.clipboard.writeText(PROFILE.email)
          } catch {
            open('contact')
          }
        },
      },
      {
        key: 'wallpaper',
        group: 'Actions',
        title: 'Change wallpaper',
        icon: 'landscape',
        keywords:
          'desktop background theme settings appearance daylight twilight midnight',
        run: openWallpapers,
      },
      {
        key: 'github',
        group: 'Actions',
        title: 'Open GitHub',
        icon: 'folder',
        keywords: 'code source repos',
        run: () => window.open(PROFILE.github, '_blank', 'noreferrer'),
      },
      {
        key: 'linkedin',
        group: 'Actions',
        title: 'Open LinkedIn',
        icon: 'clipboard',
        keywords: 'resume cv career',
        run: () => window.open(PROFILE.linkedin, '_blank', 'noreferrer'),
      },
    ],
    [open, openProject, openPost, openWallpapers, posts],
  )

  const results = useMemo(() => {
    const q = query.trim()
    if (!q)
      return all.filter((r) => r.group === 'Apps' || r.key === 'copy-email')
    return search(all, q).slice(0, 12)
  }, [all, query])

  function choose(r: Result | undefined) {
    if (!r) return
    r.run()
    onClose()
  }

  useEffect(() => {
    list.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [active, query])

  return (
    <dialog
      ref={dialog}
      aria-label="Search"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="text-ink backdrop:bg-ink/35 mx-auto mt-[max(12px,env(safe-area-inset-top))] w-[calc(100%-1.5rem)] max-w-[560px] bg-transparent p-0 md:mt-[10dvh]"
    >
      <div className="border-ink bg-paper overflow-hidden rounded-lg border-2">
        <div className="border-ink bg-chrome flex items-center gap-2 border-b pr-1 pl-3 md:gap-3 md:pr-3">
          <svg
            width="19"
            height="19"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="M12 12l6 6" />
          </svg>
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              } else if (e.key === 'Enter') choose(results[active])
            }}
            placeholder="Search projects, posts, apps…"
            aria-label="Search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded
            autoComplete="off"
            autoCapitalize="off"
            enterKeyHint="go"
            aria-controls="search-results"
            aria-activedescendant={
              results[active] ? `search-${results[active].key}` : undefined
            }
            className="placeholder:text-muted h-13 min-w-0 flex-1 bg-transparent text-[16px] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-11 place-items-center text-2xl md:size-8"
          >
            <span className="title-button" aria-hidden="true">
              ×
            </span>
          </button>
        </div>

        <ul
          ref={list}
          id="search-results"
          role="listbox"
          aria-label="Results"
          className="max-h-[min(440px,calc(100dvh-150px))] overflow-auto overscroll-contain p-1.5"
        >
          {results.length === 0 ? (
            <li
              role="presentation"
              className="text-muted px-3 py-6 text-center text-[14px] wrap-anywhere"
            >
              Nothing matches “{query}”.
            </li>
          ) : null}
          {results.map((r, i) => (
            <li
              key={r.key}
              id={`search-${r.key}`}
              role="option"
              aria-selected={i === active}
              data-index={i}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse') setActive(i)
              }}
              onClick={() => choose(r)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded px-2.5 py-2 ${
                i === active ? 'bg-accent-soft' : ''
              }`}
            >
              <Icon name={r.icon} size={24} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">
                  {r.title}
                </span>
                {r.detail ? (
                  <span className="text-muted block truncate text-[12.5px]">
                    {r.detail}
                  </span>
                ) : null}
              </span>
              <span className="text-muted font-mono text-[11px]">
                {r.group.toLowerCase()}
              </span>
            </li>
          ))}
        </ul>

        <div className="border-rule bg-chrome text-muted hidden gap-4 border-t px-4 py-2 font-mono text-[11px] md:flex">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </dialog>
  )
}
