import type { Metadata, Viewport } from 'next'
import {
  Caveat,
  IBM_Plex_Mono,
  Instrument_Sans,
  Jersey_10,
} from 'next/font/google'

import Desktop from '@/components/desktop/Desktop'
import { PROFILE } from '@/data/resume'
import { getPosts } from '@/lib/posts'
import './globals.css'

const sans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
})
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
})
const pixel = Jersey_10({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-jersey',
})
const handwriting = Caveat({
  weight: '600',
  subsets: ['latin'],
  variable: '--font-caveat',
  preload: false,
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
}

export const metadata: Metadata = {
  title: { default: PROFILE.name, template: `%s — ${PROFILE.name}` },
  description: PROFILE.headline,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${pixel.variable} ${handwriting.variable}`}
    >
      <body>
        <Desktop posts={getPosts()}>{children}</Desktop>
      </body>
    </html>
  )
}
