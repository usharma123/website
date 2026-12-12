import { useSyncExternalStore } from 'react'

export const WALLPAPERS = {
  daylight: 'Daylight',
  twilight: 'Twilight',
  midnight: 'Midnight',
  dots: 'Dots',
  grid: 'Blueprint grid',
  plain: 'Plain',
} as const

export type Wallpaper = keyof typeof WALLPAPERS

const WALLPAPER_KEY = 'desktop:wallpaper'
const DEFAULT_WALLPAPER: Wallpaper = 'twilight'
let temporary: Wallpaper | undefined

function readWallpaper(): Wallpaper {
  if (temporary) return temporary
  try {
    const value = localStorage.getItem(WALLPAPER_KEY)
    if (value && Object.hasOwn(WALLPAPERS, value)) return value as Wallpaper
  } catch {
    // Private browsing may disallow access to local storage.
  }
  return DEFAULT_WALLPAPER
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(WALLPAPER_KEY, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(WALLPAPER_KEY, onChange)
  }
}

export function useWallpaper() {
  return useSyncExternalStore(subscribe, readWallpaper, () => DEFAULT_WALLPAPER)
}

export function setWallpaper(value: Wallpaper) {
  try {
    localStorage.setItem(WALLPAPER_KEY, value)
    temporary = undefined
  } catch {
    temporary = value
  }
  // The browser only sends 'storage' to other tabs.
  window.dispatchEvent(new Event(WALLPAPER_KEY))
}
