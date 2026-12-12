import PROJECTS from '../../data/projects.ts'
import type { PostMeta } from '@/lib/posts'
import type { IconName } from './icons'

export type AppId =
  | 'home'
  | 'readme'
  | 'projects'
  | 'writing'
  | 'resume'
  | 'terminal'
  | 'games'
  | 'blackjack'
  | 'higherLower'
  | 'memory'
  | 'contact'
  | 'trash'
  | 'post'
export type WinId = AppId | `project:${string}`

export const TASKBAR_HEIGHT = 52

export type AppSpec = {
  title: string
  /** Label under the desktop icon; apps without one aren't on the desktop. */
  label?: string
  icon: IconName
  /** Real route for this window, so it can be linked to and prerendered. */
  path?: string
  w: number
  h: number
}

export const APPS: Record<AppId, AppSpec> = {
  home: {
    title: 'Welcome',
    label: 'Welcome',
    icon: 'home',
    path: '/',
    w: 840,
    h: 610,
  },
  readme: {
    title: 'README.md',
    label: 'README.md',
    icon: 'doc',
    path: '/about',
    w: 560,
    h: 640,
  },
  projects: {
    title: 'Projects',
    label: 'Projects',
    icon: 'folder',
    path: '/work',
    w: 740,
    h: 640,
  },
  writing: {
    title: 'Writing',
    label: 'Writing',
    icon: 'notebook',
    path: '/blog',
    w: 660,
    h: 620,
  },
  resume: {
    title: 'Résumé',
    label: 'Résumé',
    icon: 'clipboard',
    path: '/resume',
    w: 720,
    h: 660,
  },
  terminal: {
    title: 'Terminal',
    label: 'Terminal',
    icon: 'terminal',
    w: 680,
    h: 440,
  },
  contact: {
    title: 'Contact',
    label: 'Contact',
    icon: 'mail',
    path: '/contact',
    w: 440,
    h: 390,
  },
  games: {
    title: 'Games',
    label: 'Games',
    icon: 'arcade',
    path: '/games',
    w: 700,
    h: 360,
  },
  blackjack: {
    title: 'Blackjack',
    label: 'Blackjack',
    icon: 'cards',
    path: '/games/blackjack',
    w: 560,
    h: 690,
  },
  higherLower: {
    title: 'Higher or Lower',
    label: 'Higher or Lower',
    icon: 'hilo',
    path: '/games/higher-lower',
    w: 560,
    h: 690,
  },
  memory: {
    title: 'Pairs',
    label: 'Pairs',
    icon: 'pairs',
    path: '/games/memory',
    w: 560,
    h: 620,
  },
  trash: { title: 'Trash', icon: 'trash', w: 480, h: 360 },
  post: { title: 'Post', icon: 'page', w: 800, h: 1000 },
}

export const PROJECT_SPEC: Omit<AppSpec, 'title'> = {
  icon: 'box',
  w: 620,
  h: 714,
}

export const DESKTOP_APPS: AppId[] = [
  'home',
  'readme',
  'projects',
  'writing',
  'resume',
  'terminal',
  'contact',
  'games',
]

/** Everything inside the Games folder, in the order it lists them. */
export const GAMES = [
  'blackjack',
  'higherLower',
  'memory',
] as const satisfies AppId[]

export function appForPath(pathname: string): WinId | null {
  if (pathname.startsWith('/blog/')) return 'post'
  if (pathname.startsWith('/work/')) {
    const project = PROJECTS.find((p) => pathname === `/work/${p.slug}`)
    return project ? `project:${project.slug}` : null
  }
  const hit = (Object.keys(APPS) as AppId[]).find(
    (id) => APPS[id].path === pathname,
  )
  return hit ?? null
}

export function specFor(
  id: WinId,
  posts: PostMeta[],
  postSlug: string | null,
): AppSpec {
  if (id.startsWith('project:')) {
    const p = PROJECTS.find((p) => `project:${p.slug}` === id)
    return {
      ...PROJECT_SPEC,
      title: p?.name ?? 'Project',
      icon: p?.icon ?? PROJECT_SPEC.icon,
      path: p ? `/work/${p.slug}` : undefined,
    }
  }
  const spec = APPS[id as AppId]
  if (id === 'post') {
    const post = posts.find((p) => p.slug === postSlug)
    return { ...spec, title: post?.title ?? spec.title }
  }
  return spec
}
