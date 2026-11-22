import type { Metadata } from 'next'

import { GameClosed } from '@/components/game-closed'
import { NetworkingBingo } from '@/components/networking-bingo'
import { SiteHeader } from '@/components/site-header'
import { isGameOpen } from '@/lib/game-settings'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Networking Bingo · SEES '30",
  description: 'Meet people you don’t know yet at the SEES ’30 Mixer.',
}

export default async function PlayPage() {
  const open = await isGameOpen('bingo')
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen px-3 py-8 sm:px-4 sm:py-12">
        <section className="mx-auto max-w-xl space-y-6">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-secondary">SEES&apos;30 Mixer</p>
            <h1 className="mt-3 font-display text-4xl text-primary text-glow-pink">Networking Bingo</h1>
          </div>
          {open ? (
            <NetworkingBingo />
          ) : (
            <GameClosed
              title="Bingo has ended"
              message="Thanks for playing Mystery Guest Bingo and meeting so many new people! See who came out on top."
              links={[
                { href: '/play/leaderboard', label: '🏆 Final bingo leaderboard', primary: true },
                { href: '/memories', label: '📸 Event photos' },
              ]}
            />
          )}
        </section>
      </main>
    </>
  )
}
