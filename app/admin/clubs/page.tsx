import Link from 'next/link'
import AdminClubs from '@/components/AdminClubs'

export default function AdminClubsPage() {
  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <Link href="/campus" className="text-xs uppercase tracking-[.3em] text-indigo-300">← Campus</Link>
      <h1 className="mt-4 font-serif text-5xl">Club review</h1>
      <p className="mt-2 max-w-2xl text-slate-300">Approve new clubs, suspend broken ones, and mark official clubs as Verified.</p>
      <AdminClubs />
    </main>
  )
}