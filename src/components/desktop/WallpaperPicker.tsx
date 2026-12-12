'use client'

import { useEffect, useRef } from 'react'

import { useDesktop } from './context'
import { Icon } from './icons'
import { WALLPAPERS, type Wallpaper } from './wallpapers'

export default function WallpaperPicker({ onClose }: { onClose: () => void }) {
  const { wallpaper, setWallpaper } = useDesktop()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    element.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="wallpaper-title"
      className="bg-paper text-ink border-ink backdrop:bg-ink/30 m-auto max-h-[90dvh] w-[min(500px,94vw)] overflow-y-auto rounded-lg border-2 p-0 shadow-xl"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <header className="title-bar">
        <Icon name="landscape" />
        <h2 id="wallpaper-title">Wallpaper</h2>
        <button
          type="button"
          className="title-button"
          aria-label="Close wallpaper picker"
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
        {(Object.keys(WALLPAPERS) as Wallpaper[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={wallpaper === id}
            onClick={() => {
              setWallpaper(id)
              onClose()
            }}
            className="border-rule hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent-soft rounded-md border-2 p-1.5 text-sm font-semibold"
          >
            <span
              className={`wallpaper-${id} bg-desk mb-1.5 block aspect-[8/5] rounded-sm`}
            />
            {WALLPAPERS[id]}
          </button>
        ))}
      </div>
    </dialog>
  )
}
