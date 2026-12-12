'use client'

import { AppLink } from '../AppLink'
import { APPS, GAMES } from '../apps'
import type { Card } from '../games/cards'
import PlayingCard, { CardBack } from '../games/PlayingCard'
import styles from '../games/table.module.css'
import { Toolbar } from '../Window'

type Face = Card | 'back'

const ABOUT: Record<(typeof GAMES)[number], { blurb: string; hand: Face[] }> = {
  blackjack: {
    blurb: 'Closest to 21 without going over. The dealer draws to 17.',
    hand: [
      { rank: 'A', suit: '♠' },
      { rank: 'K', suit: '♥' },
    ],
  },
  higherLower: {
    blurb: 'Call the next card off the deck. See how long a streak lasts.',
    hand: [{ rank: '7', suit: '♦' }, 'back'],
  },
  memory: {
    blurb: 'Six pairs face down. Clear the board in as few moves as you can.',
    hand: ['back', { rank: 'Q', suit: '♣' }, 'back'],
  },
}

export default function Games() {
  return (
    <div>
      <h1 className="sr-only">Games</h1>
      <Toolbar>
        <span className="text-muted mr-auto font-mono text-[12px]">
          ~/games
        </span>
        <span className="text-muted font-mono text-[12px]">
          {GAMES.length} items
        </span>
      </Toolbar>
      <div className="mx-auto grid max-w-[900px] gap-3 p-4 @xl:grid-cols-3">
        {GAMES.map((id) => (
          <GameTile key={id} id={id} />
        ))}
      </div>
    </div>
  )
}

function GameTile({ id }: { id: (typeof GAMES)[number] }) {
  const { blurb, hand } = ABOUT[id]
  return (
    <AppLink
      app={id}
      className="group border-ink bg-paper hover:bg-accent-soft flex flex-col overflow-hidden rounded-md border-[1.5px] text-left shadow-[2px_2px_var(--color-ink)] active:translate-y-px active:shadow-none"
    >
      <div className={styles.preview} aria-hidden="true">
        {hand.map((face, i) =>
          face === 'back' ? (
            <CardBack key={i} />
          ) : (
            <PlayingCard key={i} card={face} />
          ),
        )}
      </div>
      <div className="border-ink border-t-[1.5px] p-3">
        <span className="font-semibold group-hover:underline">
          {APPS[id].title}
        </span>
        <p className="text-muted mt-1 text-[13.5px] leading-snug">{blurb}</p>
      </div>
    </AppLink>
  )
}
