import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import PROJECTS from '@/data/projects'

export const dynamicParams = false

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = PROJECTS.find((p) => p.slug === slug)
  if (!project) notFound()
  return { title: project.name, description: project.description }
}

// The root layout renders the project window, including on direct visits.
export default function Page() {
  return null
}
