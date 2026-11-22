import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AdminClass } from '@/components/admin-class'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Class site admin', robots: { index: false, follow: false }, referrer: 'no-referrer' }

// Organizers open /admin/class?key=<ADMIN_SECRET>.
export default async function AdminClassPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const params = await searchParams
  if (!process.env.ADMIN_SECRET || params.key !== process.env.ADMIN_SECRET) notFound()
  return (
    <main className="min-h-screen px-4 py-8">
      <AdminClass adminKey={params.key as string} />
    </main>
  )
}
