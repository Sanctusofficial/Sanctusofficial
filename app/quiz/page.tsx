import type { Metadata } from 'next'

import { GameClosed } from '@/components/game-closed'
import { SiteHeader } from '@/components/site-header'
import { TeamQuiz } from '@/components/team-quiz'
import { isGameOpen } from '@/lib/game-settings'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "SEES Quiz · SEES '30",
  description: 'The live team quiz at the SEES ’30 Mixer. One phone per team!',
}

export default async function QuizPage() {
  const open = await isGameOpen('quiz')
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen px-3 py-8 sm:px-4 sm:py-12">
        <section className="mx-auto max-w-xl space-y-6">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-secondary">SEES&apos;30 Mixer · live</p>
            <h1 className="mt-3 font-display text-4xl text-primary text-glow-pink">SEES Quiz</h1>
          </div>
          {open ? (
            <TeamQuiz />
          ) : (
            <GameClosed
              title="The quiz is closed"
              message="Thanks to everyone who joined in! Keep an eye out for the next SEES'30 event."
              links={[
                { href: '/games', label: '🏆 Final team scores', primary: true },
                { href: '/memories', label: '📸 Event photos' },
              ]}
            />
          )}
        </section>
      </main>
    </>
  )
}
