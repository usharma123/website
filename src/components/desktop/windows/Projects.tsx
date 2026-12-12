'use client'

import { useRef, useState } from 'react'

import PROJECTS, { KIND_LABEL, type Project } from '@/data/projects'
import { AppLink } from '../AppLink'
import { Icon } from '../icons'
import ProjectPreview from '../ProjectPreview'
import { Toolbar } from '../Window'

const KINDS: { id: Project['kind'] | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'agents', label: 'Agents & QA' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'web', label: 'Web' },
  { id: 'research', label: 'Research' },
]

const featured = PROJECTS.filter((p) => p.featured)

export default function Projects() {
  const [kind, setKind] = useState<(typeof KINDS)[number]['id']>('all')
  const more = useRef<HTMLHeadingElement>(null)
  const rows = PROJECTS.filter((p) =>
    kind === 'all' ? !p.featured : p.kind === kind,
  )

  return (
    <div>
      <h1 className="sr-only">Projects</h1>
      <Toolbar>
        <div
          role="group"
          aria-label="Filter projects"
          className="flex flex-wrap gap-1"
        >
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={(e) => {
                setKind(k.id)
                e.currentTarget.closest('.window-content')?.scrollTo(0, 0)
              }}
              className="filter-button"
            >
              {k.label}
            </button>
          ))}
        </div>
        <span
          className="text-muted ml-auto hidden font-mono text-xs @lg:block"
          aria-live="polite"
        >
          {kind === 'all' ? PROJECTS.length : rows.length}{' '}
          {kind !== 'all' && rows.length === 1 ? 'project' : 'projects'}
        </span>
      </Toolbar>

      <div className="mx-auto max-w-[960px] px-4 pb-6 @lg:px-6">
        {kind === 'all' && (
          <section className="pt-4 pb-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-pixel flex items-center gap-2 text-[30px] leading-none">
                <Icon name="star" size={22} /> Pinned projects
              </h2>
              {rows.length > 0 && (
                <button
                  type="button"
                  className="text-accent min-h-8 text-sm font-semibold whitespace-nowrap hover:underline"
                  onClick={() => {
                    more.current?.focus({ preventScroll: true })
                    more.current?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {rows.length} more ↓
                </button>
              )}
            </div>
            <div className="grid gap-4 @lg:grid-cols-2">
              {featured.map((p) => (
                <AppLink
                  key={p.slug}
                  app={`project:${p.slug}`}
                  className="group border-ink bg-paper hover:bg-accent-soft overflow-hidden rounded-md border-[1.5px] text-left shadow-[2px_2px_var(--color-ink)] active:translate-y-px active:shadow-none"
                >
                  <ProjectPreview project={p} eager={p === featured[0]} />
                  <div className="border-ink border-t-[1.5px] p-3">
                    <div className="flex items-center gap-2">
                      <Icon name={p.icon ?? 'box'} size={21} />
                      <span className="font-semibold group-hover:underline">
                        {p.name}
                      </span>
                      <span className="text-muted ml-auto font-mono text-[11px]">
                        {KIND_LABEL[p.kind]}
                      </span>
                    </div>
                    <p className="text-muted mt-1.5 text-sm leading-snug">
                      {p.summary ?? p.description}
                    </p>
                  </div>
                </AppLink>
              ))}
            </div>
          </section>
        )}

        <section className={kind === 'all' ? '' : 'pt-4'}>
          <h2
            ref={more}
            tabIndex={-1}
            className="font-pixel mb-2 flex scroll-mt-16 items-center gap-2 text-[30px] leading-none"
          >
            <Icon name="folder" size={23} />
            {kind === 'all'
              ? 'More projects'
              : KINDS.find((k) => k.id === kind)?.label}
          </h2>
          <ul className="border-rule divide-rule divide-y border-y">
            {rows.map((p) => (
              <li key={p.slug}>
                <AppLink
                  app={`project:${p.slug}`}
                  className="hover:bg-accent-soft focus-visible:bg-accent-soft grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1 px-1 py-3 @xl:grid-cols-[155px_1fr_auto]"
                >
                  <strong className="text-[15px] font-semibold">
                    {p.name}
                  </strong>
                  <span className="text-muted col-span-2 row-start-2 text-sm @xl:col-span-1 @xl:row-start-auto">
                    {p.description}
                  </span>
                  <span className="text-muted font-mono text-[11.5px]">
                    {KIND_LABEL[p.kind]} ↗
                  </span>
                </AppLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
