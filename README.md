# Utsav Sharma’s personal site

The site opens on a small desktop. Welcome introduces me and gives visitors
quick access to my projects, writing, and experience. On phones, the launcher
has separate Apps and Pinned pages and opens one full-screen window at a time.

## Getting around

- Pick a wallpaper from the landscape icon. Daylight, Twilight, and Midnight
  have matching window colors. The choice is saved in the browser.
- Search with **⌘K** or **Ctrl+K**. Use the arrow keys to pick a result and
  Enter to open it. A backtick opens Terminal outside text fields.
- Drag a title bar to either edge to split the screen, or to the top to
  maximize. The monitor button hides and restores all windows.
- On a phone, tap Pinned or swipe across the launcher. Tap the bottom handle
  to go Home. Swipe up and hold to see recent apps.
- Try `ls`, `cat README.md`, or `open projects/sitefs` in Terminal.

Next.js prerenders the introductory page, the résumé, project details,
Markdown posts, and the card games. Each project and article has a Copy link
button. Direct visits open the corresponding window.

## Development

Use Node.js 24 and the version of pnpm pinned in `package.json`.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open [localhost:3000](http://localhost:3000). Run the checks with
`corepack pnpm lint`, `corepack pnpm test`, and `corepack pnpm build`.

## Where things live

| Content or behavior                           | Source                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| Profile and education                         | `src/data/resume.ts`                                                    |
| Experience and research                       | `src/data/experience.ts`, `src/data/research.ts`                        |
| Projects, pinned summaries, and related posts | `src/data/projects.ts`                                                  |
| Articles                                      | `src/content/posts/*.md`                                                |
| Routes and default window sizes               | `src/components/desktop/apps.ts`                                        |
| Window state and navigation                   | `src/components/desktop/state.ts`, `src/components/desktop/Desktop.tsx` |
| Launcher and gestures                         | `src/components/desktop/mobile/`                                        |
| Wallpapers, mascot, and icon sprite           | `public/art/`                                                           |
| Fonts, window colors, and prose               | `src/app/layout.tsx`, `src/app/globals.css`                             |

The app uses the Next.js App Router, React, Tailwind CSS, CSS modules, and
`next-mdx-remote`. The desktop and phone share their windows and search index.
