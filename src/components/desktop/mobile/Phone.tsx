'use client'

import Image from 'next/image'
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'

import PROJECTS from '@/data/projects'
import type { PostMeta } from '@/lib/posts'
import { PROFILE } from '@/data/resume'
import { AppLink, PostLink } from '../AppLink'
import { APPS, DESKTOP_APPS, type WinId } from '../apps'
import { useDesktop } from '../context'
import { Icon } from '../icons'
import type { Win } from '../state'
import { dismissGesture, navigationGesture, type PhoneView } from './gestures'
import styles from './phone.module.css'

type Props = {
  view: PhoneView
  onView: (view: PhoneView) => void
  wins: Win[]
  focusedId?: WinId
  titleOf: (id: WinId) => string
  iconFor: (id: WinId, size: number) => ReactNode
  onOpen: (id: WinId) => void
  onClose: (id: WinId) => void
  posts: PostMeta[]
}

export default function Phone(props: Props) {
  const { view, onView, focusedId, titleOf } = props
  return (
    <div className={styles.phone} data-view={view}>
      {view === 'app' ? (
        <header className={styles.appHeader}>
          <button
            type="button"
            onClick={() => onView('home')}
            aria-label="Go to home screen"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 5-7 7 7 7" />
            </svg>
            <span>Home</span>
          </button>
          <span>
            {focusedId === 'post'
              ? 'Reader'
              : focusedId
                ? titleOf(focusedId)
                : ''}
          </span>
          <button
            type="button"
            onClick={() => onView('recents')}
            aria-label="Show recent apps"
          >
            <SwitcherIcon />
          </button>
        </header>
      ) : null}
      {view === 'home' ? <HomeScreen {...props} /> : null}
      {view === 'recents' ? <RecentApps {...props} /> : null}
      <HomeGesture onView={onView} />
    </div>
  )
}

function HomeScreen({ onView, onOpen, posts }: Props) {
  const [page, setPage] = useState(0)
  const pages = useRef<HTMLDivElement>(null)
  const { openSearch, openWallpapers } = useDesktop()
  const latest = posts[0]
  const pinned = PROJECTS.filter((p) => p.featured)

  function goPage(next: number) {
    const el = pages.current
    if (!el) return
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }

  return (
    <div className={styles.home}>
      <header className={styles.homeHeader}>
        <span>
          <Icon name="flower" /> utsav.sh
        </span>
        <button
          type="button"
          aria-label="Change wallpaper"
          onClick={openWallpapers}
        >
          <Icon name="landscape" size={28} />
        </button>
      </header>
      <div
        ref={pages}
        className={styles.pages}
        role="main"
        aria-label="Home screen pages"
        onScroll={(e) => {
          const el = e.currentTarget
          if (el.clientWidth)
            setPage(Math.round(el.scrollLeft / el.clientWidth))
        }}
      >
        <h1 className="sr-only">{PROFILE.name}</h1>
        <section
          className={styles.page}
          aria-label="Apps page"
          inert={page !== 0}
        >
          <div className={styles.widget}>
            <button
              type="button"
              className={styles.profile}
              onClick={() => onOpen('home')}
              aria-label={`Open Welcome, ${PROFILE.name}`}
            >
              <span className={styles.widgetTitle}>
                <Icon name="home" size={21} />
                Welcome
                <span aria-hidden="true">↗</span>
              </span>
              <span className={styles.identity}>
                <span>
                  <strong>
                    Utsav <span>Sharma</span>
                  </strong>
                  <span>Software engineer at CLS</span>
                </span>
                <Image
                  src="/art/companion.webp"
                  width={800}
                  height={600}
                  alt=""
                  unoptimized
                  loading="eager"
                />
              </span>
            </button>
            {latest && (
              <PostLink slug={latest.slug} className={styles.latest}>
                <Icon name="notebook" size={20} />
                <span>{latest.title}</span>
                <span aria-hidden>→</span>
              </PostLink>
            )}
          </div>
          <div className={styles.grid}>
            {[
              ...DESKTOP_APPS.filter((id) => id !== 'home'),
              'trash' as const,
            ].map((id) => (
              <AppLink
                key={id}
                app={id}
                label={`Open ${id === 'readme' ? 'About me' : APPS[id].title}`}
              >
                <Icon name={APPS[id].icon} size={48} />
                <span>{id === 'readme' ? 'About me' : APPS[id].title}</span>
              </AppLink>
            ))}
          </div>
        </section>
        <section
          className={styles.page}
          aria-label="Projects page"
          inert={page !== 1}
        >
          <div className={styles.widget}>
            <h2 className={styles.widgetTitle}>
              <Icon name="star" size={21} /> Pinned projects
            </h2>
            {pinned.map((p) => (
              <AppLink
                className={styles.project}
                key={p.slug}
                app={`project:${p.slug}`}
                label={`Open ${p.name}`}
              >
                <Icon name={p.icon ?? 'box'} size={32} />
                <span>
                  <strong>{p.name}</strong>
                  {p.summary ?? p.description}
                </span>
                <span aria-hidden>→</span>
              </AppLink>
            ))}
            <AppLink className={styles.latest} app="projects">
              <Icon name="folder" size={22} /> All {PROJECTS.length} projects
              <span aria-hidden>→</span>
            </AppLink>
          </div>
        </section>
      </div>
      <nav className={styles.dock} aria-label="Dock">
        <button
          type="button"
          aria-current={page === 0 ? 'page' : undefined}
          onClick={() => goPage(0)}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          Apps
        </button>
        <button
          type="button"
          aria-current={page === 1 ? 'page' : undefined}
          onClick={() => goPage(1)}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z" />
          </svg>
          Pinned
        </button>
        <button type="button" onClick={openSearch}>
          <SearchIcon /> Search
        </button>
        <button type="button" onClick={() => onView('recents')}>
          <SwitcherIcon /> Recents
        </button>
      </nav>
    </div>
  )
}

function RecentApps({
  wins,
  titleOf,
  iconFor,
  onClose,
  onOpen,
  onView,
}: Props) {
  const ordered = [...wins].sort((a, b) => b.z - a.z)
  return (
    <main className={styles.recents} aria-label="Recent apps">
      <header className={styles.screenHeader}>
        <h1>Recent apps</h1>
        <button type="button" onClick={() => onView('home')}>
          Done
        </button>
      </header>
      {ordered.length > 0 && (
        <p className={styles.instruction}>Swipe up on a window to close it.</p>
      )}
      <div className={styles.recentTrack}>
        {ordered.map((win) => (
          <RecentCard
            key={win.id}
            title={titleOf(win.id)}
            icon={iconFor(win.id, 88)}
            onOpen={() => onOpen(win.id)}
            onClose={() => onClose(win.id)}
          />
        ))}
        {ordered.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="home" size={64} />
            <p>No open apps</p>
            <button
              type="button"
              className="btn"
              onClick={() => onView('home')}
            >
              Back to home screen
            </button>
          </div>
        ) : null}
      </div>
    </main>
  )
}

function RecentCard({
  title,
  icon,
  onOpen,
  onClose,
}: {
  title: string
  icon: ReactNode
  onOpen: () => void
  onClose: () => void
}) {
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  return (
    <article
      className={styles.recentCard}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY }
        swiped.current = false
      }}
      onPointerCancel={() => {
        start.current = null
      }}
      onPointerUp={(e) => {
        const p = start.current
        start.current = null
        if (p && dismissGesture(e.clientX - p.x, e.clientY - p.y)) {
          swiped.current = true
          onClose()
        }
      }}
    >
      <div className={styles.recentTitle}>
        <span aria-hidden="true" />
        <button type="button" aria-label={`Close ${title}`} onClick={onClose}>
          <span className="title-button" aria-hidden="true">
            ×
          </span>
        </button>
      </div>
      <button
        type="button"
        className={styles.recentOpen}
        onClick={() => {
          if (!swiped.current) onOpen()
        }}
        aria-label={`Return to ${title}`}
      >
        {icon}
        <strong>{title}</strong>
        <span>Tap to return →</span>
      </button>
    </article>
  )
}

function HomeGesture({ onView }: { onView: (view: PhoneView) => void }) {
  const start = useRef<{ x: number; y: number; time: number } | null>(null)
  const swiped = useRef(false)
  function end(e: PointerEvent<HTMLButtonElement>) {
    const p = start.current
    start.current = null
    if (!p) return
    const view = navigationGesture(
      e.clientX - p.x,
      e.clientY - p.y,
      performance.now() - p.time,
    )
    if (view) {
      swiped.current = true
      onView(view)
    }
  }
  return (
    <button
      type="button"
      className={styles.homeGesture}
      aria-label="Home. Swipe up and hold for recent apps."
      title="Swipe up for Home; hold for recent apps"
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY, time: performance.now() }
        swiped.current = false
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerUp={end}
      onPointerCancel={() => {
        start.current = null
      }}
      onClick={() => {
        if (!swiped.current) onView('home')
        swiped.current = false
      }}
    >
      <span />
    </button>
  )
}

function SwitcherIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="8" y="5" width="12" height="16" rx="3" />
      <path d="M5 17H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </svg>
  )
}
