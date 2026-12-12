'use client'

import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'

import { TASKBAR_HEIGHT, type AppSpec } from './apps'
import { Icon } from './icons'
import type { Rect, Win } from './state'
import { PHONE_MEDIA } from './mobile/gestures'

type Props = {
  win: Win
  spec: AppSpec & { title: string }
  focused: boolean
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMax: () => void
  onRect: (rect: Rect) => void
  /** Dropped against the top edge while dragging. */
  onMaximize: () => void
  children: ReactNode
}

export default function Window({
  win,
  spec,
  focused,
  onFocus,
  onClose,
  onMinimize,
  onToggleMax,
  onRect,
  onMaximize,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  // Keep tab navigation in the window just opened, including when a
  // keyboard shortcut or the search dialog opened it.
  useEffect(() => {
    const el = ref.current
    if (!focused || !el || el.contains(document.activeElement)) return
    const input =
      !window.matchMedia(PHONE_MEDIA).matches &&
      el.querySelector<HTMLElement>('[data-autofocus]')
    if (input) input.focus()
    else if (win.z > 1) el.focus({ preventScroll: true })
  }, [focused, win.z])

  // Drags and resizes write straight to the element and only commit to
  // state on release, so window contents don't re-render on every move.
  function track(e: PointerEvent, mode: 'move' | 'resize') {
    const el = ref.current
    if (
      !el ||
      win.maximized ||
      e.button !== 0 ||
      window.matchMedia(PHONE_MEDIA).matches
    )
      return
    e.preventDefault()
    const start = el.getBoundingClientRect()
    const px = e.clientX
    const py = e.clientY
    const vw = window.innerWidth
    const vh = window.innerHeight - TASKBAR_HEIGHT
    let moved = false
    let rect: Rect = {
      x: start.left,
      y: start.top,
      w: start.width,
      h: start.height,
    }

    // Dragging into a screen edge snaps: left/right halves, or the top to
    // maximize. A ghost outline previews where the window will land.
    let snap: 'left' | 'right' | 'max' | null = null
    const ghost = document.createElement('div')
    ghost.className =
      'pointer-events-none absolute rounded-lg border-2 border-dashed border-accent bg-accent/10 transition-all duration-100'
    const snapRect = (s: typeof snap): Rect | null =>
      s === 'left'
        ? { x: 0, y: 0, w: Math.round(vw / 2), h: vh }
        : s === 'right'
          ? { x: Math.round(vw / 2), y: 0, w: vw - Math.round(vw / 2), h: vh }
          : s === 'max'
            ? { x: 0, y: 0, w: vw, h: vh }
            : null

    const move = (ev: globalThis.PointerEvent) => {
      const dx = ev.clientX - px
      const dy = ev.clientY - py
      if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return
      moved = true
      if (mode === 'move') {
        const next =
          ev.clientY <= 2
            ? 'max'
            : ev.clientX <= 4
              ? 'left'
              : ev.clientX >= vw - 4
                ? 'right'
                : null
        if (next !== snap) {
          snap = next
          const r = snapRect(snap)
          if (r) {
            Object.assign(ghost.style, {
              left: `${r.x + 6}px`,
              top: `${r.y + 6}px`,
              width: `${r.w - 12}px`,
              height: `${r.h - 12}px`,
              zIndex: String(win.z - 1),
            })
            el.parentElement?.appendChild(ghost)
          } else ghost.remove()
        }
      }
      rect =
        mode === 'move'
          ? {
              ...rect,
              x: clamp(start.left + dx, 0, vw - start.width),
              y: clamp(start.top + dy, 0, vh - start.height),
            }
          : {
              ...rect,
              w: clamp(start.width + dx, 320, vw - start.left),
              h: clamp(start.height + dy, 200, vh - start.top),
            }
      Object.assign(el.style, {
        right: 'auto',
        bottom: 'auto',
        margin: '0',
        maxHeight: 'none',
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.w}px`,
        height: `${rect.h}px`,
      })
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      document.body.style.userSelect = ''
      ghost.remove()
      if (!moved) return
      const r = snapRect(snap)
      if (snap === 'max') {
        onRect(rect)
        onMaximize()
      } else if (r) {
        Object.assign(el.style, {
          left: `${r.x}px`,
          top: `${r.y}px`,
          width: `${r.w}px`,
          height: `${r.h}px`,
        })
        onRect(r)
      } else onRect(rect)
    }
    document.body.style.userSelect = 'none'
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={spec.title}
      data-focused={focused}
      data-app={win.id}
      onFocusCapture={(e) => {
        if (!focused && e.target.matches(':focus-visible')) onFocus()
      }}
      onPointerDownCapture={(e) => {
        // Closing or minimizing a background window must not raise it first.
        if (!(e.target as Element).closest('[data-window-controls]')) onFocus()
      }}
      style={{ ...placement(win, spec), zIndex: win.z }}
      className={[
        'win border-ink bg-paper pointer-events-auto absolute flex-col overflow-hidden rounded-lg border-2',
        win.maximized ? '!inset-0 !h-full !w-full !rounded-none' : '',
        win.minimized ? 'hidden' : 'flex',
      ].join(' ')}
    >
      <header
        onPointerDown={(e) => track(e, 'move')}
        onDoubleClick={onToggleMax}
        className="title-bar cursor-grab touch-none active:cursor-grabbing"
      >
        <Icon name={spec.icon} size={24} />
        <h2>
          <span className="truncate">{spec.title}</span>
        </h2>
        <div
          data-window-controls
          className="flex gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <TitleButton label="Minimize" onClick={onMinimize}>
            <path d="M2 11h10" />
          </TitleButton>
          <TitleButton
            label={win.maximized ? 'Restore' : 'Maximize'}
            onClick={() => {
              onFocus()
              onToggleMax()
            }}
          >
            <path
              d={
                win.maximized
                  ? 'M2 5h7v7H2zM5 5V2h7v7H9'
                  : 'M2 2h10v10H2zM2 4h10'
              }
            />
          </TitleButton>
          <TitleButton label="Close" onClick={onClose}>
            <path d="M2 2l10 10M12 2 2 12" />
          </TitleButton>
        </div>
      </header>

      <div className="window-content @container min-h-0 flex-1 overflow-auto">
        {children}
      </div>

      {win.maximized ? null : (
        <div
          aria-hidden
          onPointerDown={(e) => track(e, 'resize')}
          className="absolute right-0 bottom-0 hidden size-4 cursor-nwse-resize touch-none md:block"
          style={{
            background:
              'linear-gradient(135deg, transparent 50%, var(--color-ink) 50%, var(--color-ink) 58%, transparent 58%, transparent 70%, var(--color-ink) 70%, var(--color-ink) 78%, transparent 78%)',
          }}
        />
      )}
    </section>
  )
}

/** A strip pinned under the title bar — tabs, a path, filters. */
export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="border-ink bg-chrome sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b-[1.5px] px-3 py-2 text-[13px]">
      {children}
    </div>
  )
}

function TitleButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="title-button"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(n, max))
}

/** Windows opened in the browser have pixel coordinates; ones rendered on
 *  the server fall back to their CSS slot so there's no hydration jump. */
function placement(win: Win, spec: AppSpec): CSSProperties {
  if (win.x !== undefined && win.y !== undefined && win.w && win.h) {
    // A previously positioned window must remain reachable after a resize.
    return {
      left: `clamp(0px, ${win.x}px, 100% - ${win.w}px)`,
      top: `clamp(0px, ${win.y}px, 100% - ${win.h}px)`,
      width: `min(100%, ${win.w}px)`,
      height: `min(100%, ${win.h}px)`,
    }
  }
  return {
    inset: 0,
    margin: 'auto',
    width: `min(${spec.w}px, max(580px, 100% - 216px))`,
    height: win.id === 'home' ? 'fit-content' : spec.h,
    maxHeight: win.maximized ? '100%' : 'calc(100% - 36px)',
  }
}
