'use client'
import { useEffect, useState } from 'react'

type Apod = {
  title: string; date: string; explanation: string; copyright: string | null
  type: string; url: string; thumb: string | null; source: string; from: string
}

export default function DiscoveryOfDay() {
  const [d, setD] = useState<Apod | null>(null)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetch('/api/apod').then(r => r.json()).then(j => (j.error ? setErr(j.error) : setD(j))).catch(() => setErr('Network error'))
  }, [])

  const img = d ? (d.type === 'image' ? d.url : d.thumb) : null
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-black/50 backdrop-blur-md">
      <div className="px-4 pt-3 text-xs uppercase tracking-[.25em] text-indigo-300">Discovery of the Day · NASA</div>
      {err && <p className="p-4 text-sm text-slate-400">Today&apos;s image is unavailable: {err}</p>}
      {!d && !err && <p className="p-4 text-sm text-slate-400">Loading from NASA…</p>}
      {d && (
        <div className="p-4">
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={d.title} loading="lazy" className="mb-3 max-h-64 w-full rounded-lg object-cover" />
          )}
          <h3 className="font-serif text-xl">{d.title}</h3>
          <p className={`mt-2 text-sm text-slate-300 ${open ? '' : 'line-clamp-4'}`}>{d.explanation}</p>
          <button onClick={() => setOpen(o => !o)} className="mt-1 text-xs text-indigo-300 hover:underline">{open ? 'Show less' : 'Read more'}</button>
          <p className="mt-3 text-xs text-slate-500">
            {d.date}{d.copyright ? ` · Image credit: ${d.copyright}` : ' · Image credit: NASA'} ·{' '}
            <a className="underline hover:text-slate-300" href={d.source} target="_blank" rel="noreferrer">Source: {d.from}</a>
            {d.type === 'video' && <> · <a className="underline hover:text-slate-300" href={d.url} target="_blank" rel="noreferrer">Watch video</a></>}
          </p>
        </div>
      )}
    </div>
  )
}