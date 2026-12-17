import Link from 'next/link'
import CampusBoard from '@/components/CampusBoard'

export default function CampusPage() {
  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <Link href="/home" className="text-xs uppercase tracking-[.3em] text-indigo-300">← MADAR</Link>
      <h1 className="mt-4 font-serif text-5xl">Campus</h1>
      <p className="mb-8 mt-2 max-w-2xl text-slate-300">Find your community. Join a club, or publish an idea and build a Crew around it.</p>
      <CampusBoard />
    </main>
  )
}