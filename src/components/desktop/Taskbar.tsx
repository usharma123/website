'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { PROFILE } from '@/data/resume'
import { APPS, DESKTOP_APPS, TASKBAR_HEIGHT, type WinId } from './apps'
import { useDesktop } from './context'
import { Icon, type IconName } from './icons'
import type { Win } from './state'
import styles from './taskbar.module.css'

type Props = {
  wins: Win[]
  focusedId?: WinId
  titleOf: (id: WinId) => string
  iconOf: (id: WinId) => IconName
  onTask: (id: WinId) => void
  showingDesktop: boolean
  onToggleDesktop: () => void
}

export default function Taskbar({
  wins,
  focusedId,
  titleOf,
  iconOf,
  onTask,
  showingDesktop,
  onToggleDesktop,
}: Props) {
  const { openSearch, openWallpapers } = useDesktop()
  const desktopLabel = showingDesktop ? 'Restore windows' : 'Show desktop'
  const tasks = useRef<HTMLDivElement>(null)
  useEffect(() => {
    tasks.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    })
  }, [focusedId, showingDesktop])

  return (
    <footer className={styles.bar} style={{ height: TASKBAR_HEIGHT }}>
      <StartMenu />
      <button
        type="button"
        className={styles.search}
        onClick={openSearch}
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        title="Search apps, projects, and posts (⌘K or Ctrl+K)"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="5.5" />
          <path d="M12 12l6 6" />
        </svg>
        <span>Search</span>
        <kbd>⌘ K</kbd>
      </button>
      <div className={styles.tasks} ref={tasks}>
        {wins.map((w) => (
          <button
            key={w.id}
            type="button"
            title={titleOf(w.id)}
            onClick={() => onTask(w.id)}
            aria-pressed={!showingDesktop && focusedId === w.id}
          >
            <Icon name={iconOf(w.id)} size={21} />
            <span className="truncate">{titleOf(w.id)}</span>
          </button>
        ))}
      </div>
      <div className={styles.tray}>
        <button
          type="button"
          onClick={openWallpapers}
          title="Change wallpaper"
          aria-label="Change wallpaper"
        >
          <Icon name="landscape" />
        </button>
        <Clock />
        <button
          type="button"
          onClick={onToggleDesktop}
          title={desktopLabel}
          aria-label={desktopLabel}
          aria-pressed={showingDesktop}
          disabled={!focusedId}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="1.5" y="2.5" width="17" height="12" rx="1" />
            <path d="M10 14v3m-5 1h10" />
          </svg>
        </button>
      </div>
    </footer>
  )
}

function subscribeClock(onChange: () => void) {
  let timer: number
  function schedule() {
    timer = window.setTimeout(
      () => {
        onChange()
        schedule()
      },
      60_000 - (Date.now() % 60_000),
    )
  }
  schedule()
  return () => clearTimeout(timer)
}

function Clock() {
  const minute = useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  )
  const now = minute === null ? null : new Date(minute * 60_000)
  return (
    <time dateTime={now?.toISOString()}>
      <span>
        {now?.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}
      </span>
      {now?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
    </time>
  )
}

function StartMenu() {
  const { open } = useDesktop()
  const [isOpen, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false)
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={isOpen}
        onClick={() => setOpen((o) => !o)}
        className={styles.start}
      >
        <Icon name="flower" size={26} />
        Start
      </button>
      {isOpen && (
        <nav className={styles.menu} aria-label="Start menu">
          <header>
            <Image
              src="/avatar.png"
              alt=""
              width={44}
              height={48}
              className="border-ink rounded border"
            />
            <div>
              <strong>{PROFILE.name}</strong>
              <p>Software engineer at CLS</p>
            </div>
          </header>
          {DESKTOP_APPS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                open(id)
                setOpen(false)
              }}
            >
              <Icon name={APPS[id].icon} size={22} />
              {APPS[id].label}
              {id === 'terminal' && <kbd className="ml-auto">`</kbd>}
            </button>
          ))}
          <div>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={`mailto:${PROFILE.email}`}>Email ↗</a>
          </div>
        </nav>
      )}
    </div>
  )
}
