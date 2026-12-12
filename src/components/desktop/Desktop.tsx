'use client'

import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'

import type { PostMeta } from '@/lib/posts'
import { AppLink } from './AppLink'
import {
  APPS,
  appForPath,
  DESKTOP_APPS,
  TASKBAR_HEIGHT,
  specFor,
  type AppId,
  type AppSpec,
  type WinId,
} from './apps'
import ContextMenu from './ContextMenu'
import { DesktopContext, type DesktopApi } from './context'
import { Icon } from './icons'
import Search from './Search'
import Phone from './mobile/Phone'
import { useWindowLocation } from './useWindowLocation'
import { PHONE_MEDIA, type PhoneView } from './mobile/gestures'
import StickyNote from './StickyNote'
import Taskbar from './Taskbar'
import WallpaperPicker from './WallpaperPicker'
import { setWallpaper, useWallpaper } from './wallpapers'
import Window from './Window'
import {
  focusedWin,
  initialState,
  reducer,
  type Rect,
  type State,
} from './state'
import Home from './windows/Home'
import Post from './windows/Post'

// Window bodies load on demand; Home ships with the page because it's what
// most visitors see first.
const Readme = dynamic(() => import('./windows/Readme'))
const Projects = dynamic(() => import('./windows/Projects'))
const ProjectDetail = dynamic(() => import('./windows/ProjectDetail'))
const Writing = dynamic(() => import('./windows/Writing'))
const Resume = dynamic(() => import('./windows/Resume'))
const Terminal = dynamic(() => import('./windows/Terminal'))
const Contact = dynamic(() => import('./windows/Contact'))
const Trash = dynamic(() => import('./windows/Trash'))
const Games = dynamic(() => import('./windows/Games'))
const Blackjack = dynamic(() => import('./windows/Blackjack'))
const HigherLower = dynamic(() => import('./windows/HigherLower'))
const Memory = dynamic(() => import('./windows/Memory'))

export default function Desktop({
  posts,
  children,
}: {
  posts: PostMeta[]
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [state, dispatch] = useReducer(reducer, pathname, initialState)
  const [phoneView, setPhoneView] = useState<PhoneView>(() =>
    pathname === '/' ? 'home' : 'app',
  )
  const [loadedPost, setLoadedPost] = useState<string | null>(state.postSlug)
  const [searchOpen, setSearchOpen] = useState(false)
  const [showingDesktop, setShowingDesktop] = useState(false)
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const wallpaper = useWallpaper()
  const [pickingWallpaper, setPickingWallpaper] = useState(false)

  // Handlers read the latest state through a ref so they stay stable.
  const stateRef = useRef<State>(state)
  useLayoutEffect(() => {
    stateRef.current = state
  }, [state])

  // The URL follows the focused window, but only once the visitor has
  // done something — a route shouldn't rewrite itself on load.
  const touched = useRef(false)

  const place = useCallback((spec: AppSpec): Rect | undefined => {
    const vw = window.innerWidth
    const vh = window.innerHeight - TASKBAR_HEIGHT
    if (window.matchMedia(PHONE_MEDIA).matches) return undefined
    const n = stateRef.current.wins.filter((w) => !w.minimized).length
    const offset = [0, 1, -1, 2, -2][n % 5]
    const w = Math.min(spec.w, vw - 48)
    const h = Math.min(spec.h, vh - 36)
    const x = clamp(Math.round((vw - w) / 2) + offset * 32, 16, vw - w - 16)
    const y = clamp(Math.round((vh - h) / 2) + offset * 20, 16, vh - h - 16)
    return { x, y, w, h }
  }, [])

  const open = useCallback(
    (id: WinId) => {
      touched.current = true
      setPhoneView('app')
      setShowingDesktop(false)
      const exists = stateRef.current.wins.some((w) => w.id === id)
      const spec = specFor(id, posts, stateRef.current.postSlug)
      // Record intentional visits. Merely focusing or moving a window
      // updates the current entry in useWindowLocation.
      if (spec.path && spec.path !== window.location.pathname)
        window.history.pushState(null, '', spec.path)
      dispatch({
        type: 'open',
        id,
        rect: exists || id === 'home' ? undefined : place(spec),
      })
    },
    [place, posts],
  )

  const api = useMemo<DesktopApi>(
    () => ({
      posts,
      open,
      close: (id) => {
        touched.current = true
        dispatch({ type: 'close', id })
      },
      openProject: (slug) => open(`project:${slug}`),
      openPost: (slug) => {
        dispatch({ type: 'post', slug })
        open('post')
        router.push(`/blog/${slug}`, { scroll: false })
      },
      mountPost: (slug) => {
        setLoadedPost(slug)
        dispatch({ type: 'post', slug })
        return () => setLoadedPost((s) => (s === slug ? null : s))
      },
      openSearch: () => setSearchOpen(true),
      openWallpapers: () => setPickingWallpaper(true),
      wallpaper,
      setWallpaper,
    }),
    [open, posts, router, wallpaper],
  )

  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeMenu = useCallback(() => setMenu(null), [])

  const focused = focusedWin(state)
  const visiblePhoneView = phoneView === 'app' && !focused ? 'home' : phoneView
  const changePhoneView = useCallback((view: PhoneView) => {
    touched.current = true
    setPhoneView(view)
    if (view === 'home' && window.matchMedia(PHONE_MEDIA).matches) {
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur()
      if (window.location.pathname !== '/')
        window.history.pushState(null, '', '/')
    }
  }, [])

  useEffect(() => {
    function restoreVisit() {
      const path = window.location.pathname
      const id = appForPath(path)
      if (!id) return
      setSearchOpen(false)
      setPickingWallpaper(false)
      setMenu(null)
      if (id === 'home' && window.matchMedia(PHONE_MEDIA).matches) {
        changePhoneView('home')
        return
      }
      // The router restores the article itself. Bring its window forward
      // even if Back previously unmounted it.
      if (id === 'post')
        dispatch({ type: 'post', slug: path.slice('/blog/'.length) })
      open(id)
    }
    window.addEventListener('popstate', restoreVisit)
    return () => window.removeEventListener('popstate', restoreVisit)
  }, [changePhoneView, open])

  useWindowLocation({
    focusedId: focused?.id,
    spec: focused ? specFor(focused.id, posts, state.postSlug) : null,
    postSlug: state.postSlug,
    loadedPost,
    phoneView,
    touched,
  })

  // Going back past the first post leaves the reader window with nothing
  // to show, so close it.
  useEffect(() => {
    if (!pathname.startsWith('/blog/') && !loadedPost)
      dispatch({ type: 'close', id: 'post' })
  }, [pathname, loadedPost])

  // ⌘K / Ctrl+K searches; ` toggles the terminal when you're not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (pickingWallpaper || e.isComposing) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
        return
      }
      const t = e.target as HTMLElement | null
      const typing =
        t?.isContentEditable ||
        t?.tagName === 'INPUT' ||
        t?.tagName === 'TEXTAREA'
      if (e.key === '`' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        const top = focusedWin(stateRef.current)
        if (top?.id === 'terminal' && !showingDesktop)
          dispatch({ type: 'minimize', id: 'terminal' })
        else open('terminal')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, pickingWallpaper, showingDesktop])

  function arrange() {
    touched.current = true
    const vw = window.innerWidth
    const vh = window.innerHeight - TASKBAR_HEIGHT
    const order = state.wins
      .filter((w) => !w.minimized)
      .sort((a, b) => a.z - b.z)
    const last = Math.max(1, order.length - 1)
    const dx = Math.min(32, Math.floor((vw - 480) / last))
    const dy = Math.min(28, Math.floor(vh / 3 / last))
    const rects = order.map((w, i) => {
      const spec = specFor(w.id, posts, state.postSlug)
      const x = 120 + i * dx
      const y = 18 + i * dy
      return {
        x,
        y,
        w: Math.min(spec.w, vw - x - 18),
        h: Math.min(spec.h, vh - y - 18),
      }
    })
    dispatch({ type: 'arrange', rects })
  }

  function onDesktopMenu(e: MouseEvent) {
    // Only the bare desktop gets the custom menu; windows keep the browser's.
    if (
      window.matchMedia(PHONE_MEDIA).matches ||
      (e.target as HTMLElement).closest('section, footer, dialog, aside, a')
    )
      return
    e.preventDefault()
    // Keep the menu on screen near the right and bottom edges.
    setMenu({
      x: Math.min(e.clientX, window.innerWidth - 232),
      y: Math.max(4, Math.min(e.clientY, window.innerHeight - 200)),
    })
  }

  const postWin = state.wins.find((w) => w.id === 'post')

  function frame(id: WinId, body: ReactNode) {
    const w = state.wins.find((w) => w.id === id)
    if (!w) return null
    return (
      <Window
        key={id}
        win={w}
        spec={specFor(id, posts, state.postSlug)}
        focused={focused?.id === id}
        onFocus={() => dispatch({ type: 'focus', id })}
        onClose={() => api.close(id)}
        onMinimize={() => dispatch({ type: 'minimize', id })}
        onToggleMax={() => dispatch({ type: 'toggleMax', id })}
        onMaximize={() => {
          if (!w.maximized) dispatch({ type: 'toggleMax', id })
        }}
        onRect={(rect) => dispatch({ type: 'rect', id, rect })}
      >
        {body}
      </Window>
    )
  }

  return (
    <DesktopContext.Provider value={api}>
      <div
        className={`wallpaper wallpaper-${wallpaper} fixed inset-0 overflow-hidden`}
        data-phone-view={visiblePhoneView}
        onContextMenu={onDesktopMenu}
      >
        <nav aria-label="Desktop" className="desktop-icons">
          {DESKTOP_APPS.map((id) => (
            <DesktopIcon key={id} id={id} />
          ))}
        </nav>

        <StickyNote latest={posts[0]} />

        <div className="desktop-trash">
          <DesktopIcon id="trash" />
        </div>

        <main
          className="desktop-workspace pointer-events-none absolute inset-x-0 top-0"
          data-show-desktop={showingDesktop}
          style={{ bottom: TASKBAR_HEIGHT }}
        >
          {state.wins.map((w) => {
            if (w.id === 'post') return null
            if (w.id.startsWith('project:')) {
              return frame(
                w.id,
                <ProjectDetail slug={w.id.slice('project:'.length)} />,
              )
            }
            return frame(w.id, <AppBody id={w.id as AppId} />)
          })}

          {/* The reader window always renders the route's children so the
              post route can mount; it's only visible when it's open. */}
          {postWin ? (
            frame(
              'post',
              <Post
                slug={state.postSlug}
                loading={state.postSlug !== loadedPost}
              >
                {children}
              </Post>,
            )
          ) : (
            <div hidden>{children}</div>
          )}
        </main>

        <Taskbar
          showingDesktop={showingDesktop}
          onToggleDesktop={() => setShowingDesktop((value) => !value)}
          wins={state.wins}
          focusedId={focused?.id}
          titleOf={(id) => specFor(id, posts, state.postSlug).title}
          iconOf={(id) => specFor(id, posts, state.postSlug).icon}
          onTask={(id) => {
            if (!showingDesktop && focused?.id === id)
              dispatch({ type: 'minimize', id })
            else open(id)
          }}
        />

        <Phone
          view={visiblePhoneView}
          onView={changePhoneView}
          wins={state.wins}
          focusedId={focused?.id}
          titleOf={(id) => specFor(id, posts, state.postSlug).title}
          iconFor={(id, size) => (
            <Icon name={specFor(id, posts, state.postSlug).icon} size={size} />
          )}
          onOpen={open}
          onClose={api.close}
          posts={posts}
        />

        {menu ? (
          <ContextMenu
            x={menu.x}
            y={menu.y}
            onClose={closeMenu}
            onArrange={() => {
              setShowingDesktop(false)
              arrange()
            }}
            onCloseAll={() => {
              touched.current = true
              setShowingDesktop(false)
              dispatch({ type: 'closeAll' })
            }}
          />
        ) : null}
        {pickingWallpaper ? (
          <WallpaperPicker onClose={() => setPickingWallpaper(false)} />
        ) : null}
        {searchOpen ? <Search onClose={closeSearch} /> : null}
      </div>
    </DesktopContext.Provider>
  )
}

function AppBody({ id }: { id: AppId }) {
  switch (id) {
    case 'home':
      return <Home />
    case 'readme':
      return <Readme />
    case 'projects':
      return <Projects />
    case 'writing':
      return <Writing />
    case 'resume':
      return <Resume />
    case 'terminal':
      return <Terminal />
    case 'contact':
      return <Contact />
    case 'games':
      return <Games />
    case 'blackjack':
      return <Blackjack />
    case 'higherLower':
      return <HigherLower />
    case 'memory':
      return <Memory />
    case 'trash':
      return <Trash />
    case 'post':
      return null
  }
}

function DesktopIcon({ id }: { id: AppId }) {
  const spec = APPS[id]
  return (
    <AppLink app={id} className="desktop-icon">
      <Icon name={spec.icon} size={48} />
      <span>{spec.label ?? spec.title}</span>
    </AppLink>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(n, max))
}
