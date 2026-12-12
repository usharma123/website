'use client'

import PROJECTS, { KIND_LABEL } from '@/data/projects'
import { AppLink, PostLink } from '../AppLink'
import CopyButton from '../CopyButton'
import { useDesktop } from '../context'
import { Icon } from '../icons'
import ProjectPreview from '../ProjectPreview'
import { Toolbar } from '../Window'

export default function ProjectDetail({ slug }: { slug: string }) {
  const { posts } = useDesktop()
  const p = PROJECTS.find((p) => p.slug === slug)
  if (!p)
    return (
      <p className="text-muted p-6">This project has moved or been deleted.</p>
    )
  const post = posts.find((x) => x.slug === p.post)

  return (
    <article>
      <Toolbar>
        <AppLink
          app="projects"
          className="mr-auto py-1 font-semibold hover:underline"
        >
          ← All projects
        </AppLink>
        <CopyButton path={`/work/${p.slug}`} label="Copy link" />
      </Toolbar>
      <div className="mx-auto max-w-[760px]">
        <div className="border-ink border-b-[1.5px]">
          {p.screenshot ? (
            <a
              href={p.screenshot}
              target="_blank"
              rel="noreferrer"
              className="block cursor-zoom-in"
              aria-label={`View full screenshot of ${p.name}`}
            >
              <ProjectPreview project={p} tall eager />
            </a>
          ) : (
            <ProjectPreview project={p} tall />
          )}
        </div>
        <div className="space-y-4 px-5 py-5 @lg:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Icon name={p.icon ?? 'box'} size={32} />
            <h1 className="font-pixel text-[36px] leading-none wrap-anywhere">
              {p.name}
            </h1>
            <span className="text-muted ml-auto font-mono text-xs">
              {KIND_LABEL[p.kind]}
            </span>
          </div>
          <p className="text-[15.5px] leading-relaxed">{p.description}.</p>

          <div className="flex flex-wrap gap-2">
            {p.liveLink && (
              <a
                href={p.liveLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                Try it live ↗
              </a>
            )}
            <a
              href={p.repoUrl}
              target="_blank"
              rel="noreferrer"
              className={p.liveLink ? 'btn' : 'btn btn-primary'}
            >
              Source on GitHub ↗
            </a>
          </div>

          {post && (
            <PostLink
              slug={post.slug}
              className="border-rule hover:border-ink hover:bg-accent-soft bg-chrome flex items-start gap-3 rounded-md border p-3"
            >
              <Icon name="notebook" size={26} />
              <span>
                <strong className="block text-[15px] font-semibold">
                  {post.title} →
                </strong>
                <span className="text-muted mt-1 block text-sm">
                  {post.description}
                </span>
              </span>
            </PostLink>
          )}
        </div>
      </div>
    </article>
  )
}
