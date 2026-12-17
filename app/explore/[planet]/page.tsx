import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { PLANETS } from '@/lib/planets'

export function generateStaticParams() {
  return PLANETS.map(p => ({ planet: p.name.toLowerCase() }))
}

export default function PlanetPage({ params }: { params: Promise<{ planet: string }> }) {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-black text-slate-400">Loading…</main>}>
      <PlanetContent params={params} />
    </Suspense>
  )
}

async function PlanetContent({ params }: { params: Promise<{ planet: string }> }) {
  const { planet } = await params
  const i = PLANETS.findIndex(p => p.name.toLowerCase() === planet)
  if (i < 0) notFound()
  const p = PLANETS[i]
  const prev = PLANETS[(i + PLANETS.length - 1) % PLANETS.length]
  const next = PLANETS[(i + 1) % PLANETS.length]
  const stats = [['Diameter', p.dia], ['Day length', p.day], ['Year length', p.year]]

  return (
    <main className="min-h-screen bg-black text-slate-100">
      <section className="relative flex min-h-[60vh] items-end overflow-hidden px-[7vw] pb-14 pt-32">
        <div className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{ backgroundImage: `url(/textures/${p.tex})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />
        <div className="relative max-w-2xl">
          <Link href="/home#s1" className="text-xs uppercase tracking-[.3em] text-indigo-300">← Back to the universe</Link>
          <h1 className="mt-4 font-serif text-7xl md:text-8xl">{p.name}</h1>
          <p className="mt-3 text-xl text-slate-300">{p.intro}</p>
        </div>
      </section>

      <section className="grid gap-10 px-[7vw] py-14 md:grid-cols-2">
        <div>
          <h2 className="mb-4 font-serif text-3xl">Key facts</h2>
          <ul className="space-y-3 text-slate-300">
            {p.facts.map(f => (
              <li key={f} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">{f}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-3xl">By the numbers</h2>
          <dl className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/5">
            {stats.map(([k, v]) => (
              <div key={k} className="flex justify-between px-4 py-3">
                <dt className="text-slate-400">{k}</dt><dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-slate-500">Coming next: live NASA images, a quiz and guided tours for {p.name}.</p>
        </div>
      </section>

      <nav className="flex items-center justify-between border-t border-white/10 px-[7vw] py-8 text-sm">
        <Link href={`/explore/${prev.name.toLowerCase()}`} className="text-slate-300 hover:text-white">← {prev.name}</Link>
        <Link href="/home" className="rounded-full border border-white/25 px-5 py-2 hover:bg-white/10">Home</Link>
        <Link href={`/explore/${next.name.toLowerCase()}`} className="text-slate-300 hover:text-white">{next.name} →</Link>
      </nav>
    </main>
  )
}