'use client'
import AuthLinks from '@/components/AuthLinks'
import DiscoveryOfDay from '@/components/DiscoveryOfDay'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import VideoBackdrop from '@/components/VideoBackdrop'
import AmbientSound from '@/components/AmbientSound'
import ShootingCursor from '@/components/ShootingCursor'
import { PLANETS, SCENES } from '@/lib/planets'
const Universe = dynamic(() => import('@/components/Universe'), { ssr: false })

export default function Home() {
  const [scene, setScene] = useState(0), [focus, setFocus] = useState(-1), [free, setFree] = useState(false)
  const [zoom, setZoom] = useState(1), [intro, setIntro] = useState(true)
  useEffect(() => { const t = setTimeout(() => setIntro(false), 2800); return () => clearTimeout(t) }, [])
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setScene(+e.target.id.slice(1))), { threshold: 0.5 })
    document.querySelectorAll('section').forEach(s => io.observe(s)); return () => io.disconnect()
  }, [])
  useEffect(() => {
    document.body.style.overflow = free || focus >= 0 ? 'hidden' : ''
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (focus >= 0 ? setFocus(-1) : setFree(false))
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [free, focus])
  const S = SCENES[scene], showGL = true, p = PLANETS[focus]
  return (
    <main className="text-slate-100">
      <VideoBackdrop active={free || focus >= 0 ? 'solar' : S.video} dim={free || focus >= 0 ? 0.25 : S.gl ? 0.45 : 0.9} />
      <div className="fixed inset-0 z-0 transition-opacity duration-1000" style={{ opacity: showGL ? 1 : 0 }}><Universe focus={focus} free={free} zoom={zoom} onSelect={setFocus} /></div>
      <ShootingCursor /><AmbientSound />
      <nav className="fixed left-1/2 top-3 z-30 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-full border border-white/15 bg-black/40 px-2 py-1.5 text-sm backdrop-blur">

  {['Home', 'Explore', 'Academy', 'Campus', 'Missions', 'Opportunities', 'My Orbit'].map((n, i) =>
    <a
      key={n}
      href={`#s${i}`}
      className={`rounded-full px-3 py-1 hover:bg-white/10 ${scene === i ? 'text-white' : 'text-slate-400'}`}
    >
      {n}
    </a>
  )}

  <AuthLinks />

</nav>
      <div className={`relative z-10 transition-opacity duration-700 ${free || focus >= 0 ? 'pointer-events-none opacity-0' : ''}`}>
        {SCENES.map((s, i) => (
          <section key={s.id} id={s.id} className={`flex min-h-screen items-center px-[7vw] py-24 ${i % 2 ? 'justify-end' : ''}`}>
            <div className="max-w-lg">
              <div className="mb-2 text-xs uppercase tracking-[.25em] text-indigo-300">{s.eb}</div>
              <h2 className={`font-serif font-normal leading-tight ${i ? 'text-5xl' : 'text-8xl tracking-widest'}`}>{s.title}</h2>
              <p className="mt-4 text-slate-300">{s.text}</p>
              {i === 0 && <button onClick={() => setFree(true)} className="mt-6 rounded-full border border-white/25 px-6 py-3 hover:bg-white/10">Explore freely</button>}
              {i === 1 && <div className="mt-4 flex flex-wrap gap-2">{i === 1 && <DiscoveryOfDay />}{PLANETS.map((q, j) =>
                <button key={q.name} onClick={() => setFocus(j)} className="rounded-full border border-white/20 px-3 py-1 text-sm hover:bg-white/10">{q.name}</button>)}</div>}
              {i === 2 && <a href="/academy" className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-black">Open Academy</a>}
              {i === 3 && <a href="/campus" className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-black">Open Campus</a>}
              {i === 5 && <a href="/opportunities" className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-black">Open Opportunities Radar</a>}  
              {i === 6 && <button onClick={() => { scrollTo(0, 0); setFree(true) }} className="mt-6 rounded-full bg-white px-7 py-3 text-black">Start Exploring</button>}
            </div>
          </section>))}
      </div>
      {(free || focus >= 0) && <div className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 text-xs text-slate-400">
        <button onClick={() => (focus >= 0 ? setFocus(-1) : setFree(false))} className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-white">← Back</button>
        Drag to rotate · Click a planet
        <button aria-label="Zoom in" onClick={() => setZoom(z => Math.max(.35, z * .8))} className="rounded-full border border-white/20 px-3 py-1">+</button>
        <button aria-label="Zoom out" onClick={() => setZoom(z => Math.min(1.8, z * 1.25))} className="rounded-full border border-white/20 px-3 py-1">−</button></div>}
      {p && <aside className="fixed inset-x-3 bottom-14 z-30 max-h-[45vh] overflow-y-auto rounded-2xl border border-white/15 bg-black/60 p-5 backdrop-blur-xl md:inset-x-auto md:bottom-auto md:right-[4vw] md:top-1/2 md:max-h-none md:w-[360px] md:-translate-y-1/2 md:p-6">
        <h3 className="font-serif text-4xl">{p.name}</h3><p className="mt-1 text-slate-300">{p.intro}</p>
        <ul className="my-3 list-disc pl-5 text-sm text-slate-400">{p.facts.map(f => <li key={f}>{f}</li>)}</ul>
        <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 text-sm"><dt className="text-slate-400">Diameter</dt><dd>{p.dia}</dd><dt className="text-slate-400">Day</dt><dd>{p.day}</dd><dt className="text-slate-400">Year</dt><dd>{p.year}</dd></dl>
        <a href={`/explore/${p.name.toLowerCase()}`} className="mr-2 rounded-full bg-white px-5 py-2 text-black">Explore Planet</a>
        <button onClick={() => setFocus(-1)} className="rounded-full border border-white/25 px-5 py-2">Back</button></aside>}
      {intro && <div onClick={() => setIntro(false)} className="fixed inset-0 z-60 flex cursor-pointer flex-col items-center justify-center bg-black tracking-[.4em] text-slate-400 animate-[fadeout_2.2s_.6s_forwards]">MADAR<span className="mt-8 text-xs tracking-widest">Click to skip</span></div>}
    </main>
  )
}
