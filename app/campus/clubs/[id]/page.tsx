import Link from 'next/link'
import { Suspense } from 'react'
import ClubChat from '@/components/ClubChat'

export default function ClubChatPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-black p-10 text-slate-400">Loading…</main>}>
      <Room params={params} />
    </Suspense>
  )
}

async function Room({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <Link href="/campus" className="text-xs uppercase tracking-[.3em] text-indigo-300">← Campus</Link>
      <h1 className="mt-4 font-serif text-4xl">Club conversation</h1>
      <ClubChat clubId={Number(id)} />
    </main>
  )
}