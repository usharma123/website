export type IconName =
  | 'doc'
  | 'folder'
  | 'notebook'
  | 'clipboard'
  | 'terminal'
  | 'mail'
  | 'trash'
  | 'page'
  | 'box'
  | 'home'
  | 'cards'
  | 'arcade'
  | 'hilo'
  | 'pairs'
  | 'star'
  | 'globe'
  | 'case'
  | 'flower'
  | 'landscape'
  | 'heart'

/** The desktop, taskbar, and app windows share one cacheable pixel sprite. */
export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#302342"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <use href={`/art/icons.svg#${name}`} />
    </svg>
  )
}
