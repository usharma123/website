import { PROFILE } from '@/data/resume'
import CopyButton from '../CopyButton'
import { Icon } from '../icons'

export default function Contact() {
  return (
    <div className="mx-auto flex min-h-full max-w-[450px] flex-col items-center justify-center px-6 py-6 text-center">
      <h1 className="font-pixel flex items-center gap-3 text-[42px] leading-none">
        <Icon name="mail" size={44} /> Say hello!
      </h1>
      <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-pretty">
        Email is the fastest way to reach me. I’m happy to talk about agent
        tooling, terminals, or whatever you’re building.
      </p>
      <a
        href={`mailto:${PROFILE.email}`}
        className="mt-4 font-mono text-sm font-medium hover:underline"
      >
        {PROFILE.email}
      </a>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">
          Write email ↗
        </a>
        <CopyButton text={PROFILE.email} label="Copy email" />
      </div>
      <div className="border-rule mt-6 flex w-full justify-center gap-6 border-t border-dashed pt-4 text-sm">
        <a
          className="link"
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
        <a
          className="link"
          href={PROFILE.linkedin}
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn ↗
        </a>
      </div>
    </div>
  )
}
