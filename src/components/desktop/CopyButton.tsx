'use client'

import { useEffect, useState } from 'react'

export default function CopyButton({
  label,
  text,
  path,
}: { label: string } & (
  | { text: string; path?: never }
  | { path: string; text?: never }
)) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'failed'>('ready')
  useEffect(() => {
    if (status === 'ready') return
    const timer = setTimeout(() => setStatus('ready'), 2200)
    return () => clearTimeout(timer)
  }, [status])
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            text ?? new URL(path, location.origin).href,
          )
          setStatus('copied')
        } catch {
          setStatus('failed')
        }
      }}
    >
      <span aria-live="polite">
        {status === 'copied'
          ? 'Copied!'
          : status === 'failed'
            ? 'Copy failed'
            : label}
      </span>
    </button>
  )
}
