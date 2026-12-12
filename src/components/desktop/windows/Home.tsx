'use client'

import Image from 'next/image'
import { useId, useState, type KeyboardEvent } from 'react'

import EXPERIENCE from '@/data/experience'
import PROJECTS from '@/data/projects'
import { PROFILE } from '@/data/resume'
import { formatDate, shortMonth } from '@/lib/format'
import { AppLink, PostLink } from '../AppLink'
import { useDesktop } from '../context'
import { Icon, type IconName } from '../icons'
import styles from './home.module.css'

const FEATURED = PROJECTS.filter((p) => p.featured).slice(0, 3)
const TABS = [
  { label: 'Featured', icon: 'star', app: 'projects', more: 'All projects' },
  { label: 'Writing', icon: 'notebook', app: 'writing', more: 'All posts' },
  { label: 'Experience', icon: 'case', app: 'resume', more: 'Full résumé' },
] as const

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.main}>
        <div className={styles.intro}>
          <div className={styles.bio}>
            <h1>
              Hi, I’m <span>Utsav!</span>
            </h1>
            <p>
              I’m a software engineer at <strong>CLS</strong>, working on
              settlement systems and AI. After hours, I build developer tools
              and terminal apps, and write about what I learn.
            </p>
            <div className={styles.actions}>
              <AppLink app="projects">
                <Icon name="folder" size={22} /> View projects
              </AppLink>
              <AppLink app="contact">
                <Icon name="mail" size={22} /> Get in touch
              </AppLink>
            </div>
          </div>
          <Companion />
        </div>
        <Showcase />
      </div>
      <div className={styles.status}>
        <span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.8" />
          </svg>
          {PROFILE.location.replace('Pennsylvania', 'PA')}
        </span>
        <a href={PROFILE.github} target="_blank" rel="noreferrer">
          GitHub <span aria-hidden>↗</span>
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
          LinkedIn <span aria-hidden>↗</span>
        </a>
      </div>
    </div>
  )
}

export function Companion() {
  const [pets, setPets] = useState(0)
  return (
    <button
      type="button"
      aria-label="Pet the sleeping cat"
      title="Pet the cat"
      className={styles.companion}
      onClick={() => setPets((n) => n + 1)}
    >
      <Image
        src="/art/companion.webp"
        alt="A ginger cat sleeping on a smiling computer"
        width={800}
        height={600}
        unoptimized
        loading="eager"
        draggable={false}
      />
      {pets > 0 && (
        <span key={pets} className={styles.heart}>
          <Icon name="heart" size={22} />
        </span>
      )}
    </button>
  )
}

function Showcase() {
  const { posts } = useDesktop()
  const [tab, setTab] = useState(0)
  const panelId = useId()
  const active = TABS[tab]

  function navigate(e: KeyboardEvent<HTMLButtonElement>) {
    const last = TABS.length - 1
    const next = {
      ArrowRight: tab === last ? 0 : tab + 1,
      ArrowLeft: tab === 0 ? last : tab - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setTab(next)
    document.getElementById(`${panelId}-${next}`)?.focus()
  }

  return (
    <div className={styles.showcase}>
      <div className={styles.heading}>
        <div role="tablist" aria-label="Portfolio" className={styles.tabs}>
          {TABS.map((t, i) => (
            <button
              key={t.app}
              id={`${panelId}-${i}`}
              type="button"
              role="tab"
              aria-selected={tab === i}
              aria-controls={panelId}
              tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={navigate}
            >
              <Icon name={t.icon} size={20} />
              {t.label}
            </button>
          ))}
        </div>
        <AppLink app={active.app} className={styles.more}>
          {active.more} <span aria-hidden>→</span>
        </AppLink>
      </div>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${panelId}-${tab}`}
        data-tab={active.app}
        className={styles.list}
      >
        {active.app === 'projects' &&
          FEATURED.map((p) => (
            <AppLink key={p.slug} app={`project:${p.slug}`}>
              <Entry
                icon={p.icon ?? 'box'}
                title={p.name}
                detail={p.summary ?? p.description}
              />
            </AppLink>
          ))}
        {active.app === 'writing' &&
          posts.slice(0, 3).map((p) => (
            <PostLink key={p.slug} slug={p.slug}>
              <Entry
                icon="page"
                title={p.title}
                detail={formatDate(p.pubDate)}
              />
            </PostLink>
          ))}
        {active.app === 'resume' &&
          EXPERIENCE.slice(0, 3).map((r) => (
            <AppLink key={r.company} app="resume">
              <Entry
                icon="case"
                title={r.company}
                detail={`${r.role} · ${shortMonth(r.startDate)} – ${shortMonth(r.endDate)}`}
              />
            </AppLink>
          ))}
      </div>
    </div>
  )
}

function Entry({
  icon,
  title,
  detail,
}: {
  icon: IconName
  title: string
  detail: string
}) {
  return (
    <>
      <Icon name={icon} size={30} />
      <strong>{title}</strong>
      <span>{detail}</span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <path d="m5 3 5 5-5 5" />
      </svg>
    </>
  )
}
