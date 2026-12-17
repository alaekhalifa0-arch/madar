import Link from 'next/link'
import AcademyBoard from '@/components/AcademyBoard'

export default function AcademyPage() {
  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <Link href="/home" className="text-xs uppercase tracking-[.3em] text-indigo-300">← MADAR</Link>
      <h1 className="mt-4 font-serif text-5xl">Academy</h1>
      <p className="mt-2 max-w-2xl text-slate-300">Short lessons, real references and quick checks. Pick a path and turn curiosity into skill.</p>
      <AcademyBoard />
    </main>
  )
}