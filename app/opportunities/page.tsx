import Link from 'next/link'
import OpportunitiesBoard from '@/components/OpportunitiesBoard'

export default function OpportunitiesPage() {
  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <Link href="/home" className="text-xs uppercase tracking-[.3em] text-indigo-300">← MADAR</Link>
      <h1 className="mt-4 font-serif text-5xl">Opportunities Radar</h1>
      <p className="mb-8 mt-2 max-w-2xl text-slate-300">
        Internships, hackathons, scholarships and programmes in one place. Always confirm dates and eligibility on the official page before you apply.
      </p>
      <OpportunitiesBoard />
    </main>
  )
}