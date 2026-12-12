'use client'

import EXPERIENCE from '@/data/experience'
import { EDUCATION } from '@/data/resume'
import type { PostMeta } from '@/lib/posts'
import { PostLink } from './AppLink'
import { Icon } from './icons'
import styles from './stickyNote.module.css'

export default function StickyNote({ latest }: { latest?: PostMeta }) {
  return (
    <aside className={styles.note} aria-label="Currently">
      <h2>
        Currently <Icon name="heart" size={18} />
      </h2>
      <p>→ SWE at {EXPERIENCE[0].company.replace(/ Group$/, '')}</p>
      <p>→ MS CS at Penn ’{EDUCATION[0].endDate.slice(2)}</p>
      {latest && (
        <PostLink slug={latest.slug}>
          <span>Latest post ↗</span>
          {latest.title.split(':')[0]}
        </PostLink>
      )}
    </aside>
  )
}
