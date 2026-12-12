'use client'

import { useState } from 'react'

import EXPERIENCE from '@/data/experience'
import RESEARCH, { type ResearchAcceptance } from '@/data/research'
import { EDUCATION } from '@/data/resume'
import { shortMonth } from '@/lib/format'
import SkillGrid from '../SkillGrid'
import { Toolbar } from '../Window'

const TABS = ['Experience', 'Research', 'Education', 'Skills'] as const
type Tab = (typeof TABS)[number]

export default function Resume() {
  const [tab, setTab] = useState<Tab>('Experience')
  return (
    <div>
      <h1 className="sr-only">Résumé</h1>
      <Toolbar>
        <div
          role="group"
          aria-label="Résumé sections"
          className="flex flex-wrap gap-1"
        >
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={(e) => {
                setTab(t)
                e.currentTarget.closest('.window-content')?.scrollTo(0, 0)
              }}
              className="filter-button"
            >
              {t}
            </button>
          ))}
        </div>
      </Toolbar>

      <div className="mx-auto max-w-[820px] px-5 py-6 @lg:px-8">
        {tab === 'Experience' ? (
          <Entries
            items={EXPERIENCE.map((r) => ({
              key: `${r.company}-${r.role}`,
              title: r.role,
              org: r.company,
              when: `${shortMonth(r.startDate)} – ${shortMonth(r.endDate)}`,
              where: r.location,
              body: r.description,
              tags: r.tags,
            }))}
          />
        ) : null}
        {tab === 'Research' ? (
          <Entries
            items={RESEARCH.map((r) => ({
              key: r.title,
              title: r.title,
              org: r.org,
              when:
                r.startDate === r.endDate
                  ? shortMonth(r.endDate)
                  : `${shortMonth(r.startDate)} – ${shortMonth(r.endDate)}`,
              body: r.description,
              tags: r.stack,
              note: r.highlight,
              acceptances: r.acceptances,
            }))}
          />
        ) : null}
        {tab === 'Education' ? (
          <Entries
            items={EDUCATION.map((e) => ({
              key: e.school,
              title: e.school,
              org: `${e.degree}, ${e.field}`,
              when: `${e.startDate} – ${e.endDate}`,
              where: e.location,
            }))}
          />
        ) : null}
        {tab === 'Skills' ? <SkillGrid /> : null}
      </div>
    </div>
  )
}

type Entry = {
  key: string
  title: string
  org: string
  when: string
  where?: string
  body?: string
  tags?: string[]
  note?: string
  acceptances?: ResearchAcceptance[]
}

function Entries({ items }: { items: Entry[] }) {
  return (
    <ol className="border-ink relative space-y-6 border-l-[1.5px] pl-5">
      {items.map((e) => (
        <li key={e.key} className="relative">
          <span className="border-ink bg-marker absolute top-[7px] -left-[26px] size-[10px] rounded-full border-[1.5px]" />
          <div className="flex flex-col gap-x-3 gap-y-1 @lg:flex-row @lg:items-baseline">
            <h2 className="font-semibold">{e.title}</h2>
            <span className="text-muted font-mono text-[12px] whitespace-nowrap @lg:ml-auto">
              {e.when}
            </span>
          </div>
          <p className="text-accent mt-1 text-[14px] font-medium">
            {e.org}
            {e.where ? ` · ${e.where}` : ''}
          </p>
          {e.body ? (
            <p className="mt-1.5 text-[14.5px] leading-relaxed">{e.body}</p>
          ) : null}
          {e.note ? (
            <p className="bg-marker mt-1.5 inline-block px-1 text-[13px] font-medium">
              {e.note}
            </p>
          ) : null}
          {e.acceptances?.length ? (
            <ul className="mt-1.5 space-y-1 text-[13px]">
              {e.acceptances.map((acceptance) => (
                <li key={acceptance.venue}>
                  <span className="bg-marker px-1 font-medium">
                    {acceptance.status}
                  </span>{' '}
                  ·{' '}
                  <a
                    href={acceptance.url}
                    className="underline underline-offset-2"
                  >
                    {acceptance.venue}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {e.tags?.length ? (
            <p className="text-muted mt-1.5 font-mono text-[11.5px]">
              {e.tags.join(' / ')}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
