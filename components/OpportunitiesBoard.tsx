'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Opp = {
  id: number; title: string; organization: string; category: string; description: string | null
  eligibility: string | null; location: string | null; tags: string[] | null
  deadline: string | null; apply_url: string; verified_at: string | null
}
const STATUS = ['Saved', 'Planning to apply', 'Applied', 'Accepted', 'Rejected', 'Completed']
const CATS = ['All', 'Internship', 'Hackathon', 'Scholarship', 'Conference', 'Workshop', 'Course', 'Program']
const daysLeft = (d: string) => Math.ceil((new Date(d + 'T23:59:59').getTime() - Date.now()) / 86400000)

export default function OpportunitiesBoard() {
  const [opps, setOpps] = useState<Opp[]>([])
  const [saved, setSaved] = useState<Record<number, string>>({})
  const [uid, setUid] = useState<string | null>(null)
  const [mine, setMine] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [expired, setExpired] = useState(false)
  const [onlySaved, setOnlySaved] = useState(false)
  const [byMatch, setByMatch] = useState(false)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    const sb = createClient()
    ;(async () => {
      const { data, error } = await sb.from('opportunities').select('*').order('deadline', { ascending: true, nullsFirst: false })
      if (error) setErr(error.message); else setOpps(data as Opp[])
      const { data: s } = await sb.auth.getSession()
      const id = s.session?.user.id ?? null
      setUid(id)
      if (id) {
        const [sv, pr] = await Promise.all([
          sb.from('saved_opportunities').select('opportunity_id,status'),
          sb.from('profiles').select('skills,interests').eq('id', id).maybeSingle(),
        ])
        setSaved(Object.fromEntries((sv.data ?? []).map(r => [r.opportunity_id, r.status])))
        setMine([...(pr.data?.skills ?? []), ...(pr.data?.interests ?? [])].map((x: string) => x.toLowerCase()))
      }
      setLoading(false)
    })()
  }, [])

  async function setStatus(id: number, status: string | null) {
    if (!uid) { location.href = '/login'; return }
    const sb = createClient()
    if (status === null) {
      const { error } = await sb.from('saved_opportunities').delete().eq('opportunity_id', id)
      if (!error) setSaved(s => { const n = { ...s }; delete n[id]; return n })
    } else {
      const { error } = await sb.from('saved_opportunities').upsert({ user_id: uid, opportunity_id: id, status, updated_at: new Date().toISOString() })
      if (!error) setSaved(s => ({ ...s, [id]: status }))
    }
  }

  const view = useMemo(() => {
    const ql = q.toLowerCase()
    return opps
      .map(o => ({ o, match: (o.tags ?? []).filter(t => mine.includes(t.toLowerCase())).length }))
      .filter(({ o }) =>
        (cat === 'All' || o.category === cat) &&
        (expired || !o.deadline || daysLeft(o.deadline) >= 0) &&
        (!onlySaved || saved[o.id]) &&
        (!ql || (o.title + o.organization + (o.description ?? '') + (o.tags ?? []).join(' ')).toLowerCase().includes(ql)))
      .sort((a, b) => (byMatch ? b.match - a.match : 0))
  }, [opps, mine, q, cat, expired, onlySaved, byMatch, saved])

  const box = 'rounded-full border border-white/20 px-3 py-1 text-sm'
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search title, organisation, skill…"
          className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm outline-none focus:border-indigo-300 md:w-80" />
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)} className={`${box} ${cat === c ? 'bg-white text-black' : 'hover:bg-white/10'}`}>{c}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-300">
        <label className="flex items-center gap-2"><input type="checkbox" checked={onlySaved} onChange={e => setOnlySaved(e.target.checked)} /> My tracker only</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={byMatch} onChange={e => setByMatch(e.target.checked)} /> Best match first</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={expired} onChange={e => setExpired(e.target.checked)} /> Show closed</label>
      </div>
      {!uid && !loading && <p className="mt-3 text-sm text-slate-400"><a href="/login" className="text-indigo-300 underline">Log in</a> to save opportunities and get matches from your skills.</p>}
      {err && <p className="mt-4 text-red-300">Could not load opportunities: {err}</p>}
      {loading && <p className="mt-6 text-slate-400">Scanning the radar…</p>}
      {!loading && !err && view.length === 0 && <p className="mt-6 text-slate-400">Nothing matches these filters.</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {view.map(({ o, match }) => {
          const n = o.deadline ? daysLeft(o.deadline) : null
          return (
            <article key={o.id} className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full border border-indigo-300/40 px-2 py-0.5 text-indigo-300">{o.category}</span>
                {match > 0 && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-300">Matches your profile</span>}
              </div>
              <h3 className="mt-2 font-serif text-2xl">{o.title}</h3>
              <p className="text-sm text-slate-400">{o.organization}{o.location ? ` · ${o.location}` : ''}</p>
              {o.description && <p className="mt-3 text-sm text-slate-300">{o.description}</p>}
              {o.eligibility && <p className="mt-2 text-xs text-slate-400">Eligibility: {o.eligibility}</p>}
              <p className="mt-3 text-sm">
                {o.deadline ? <>Deadline {o.deadline} · <span className={n! < 0 ? 'text-red-300' : n! <= 14 ? 'text-amber-300' : 'text-slate-300'}>{n! < 0 ? 'Closed' : n === 0 ? 'Today' : `${n} days left`}</span></> : <span className="text-slate-400">Dates: see the official page</span>}
              </p>
              <p className="text-xs text-slate-500">{o.verified_at ? `Last verified ${o.verified_at}` : 'Not verified yet: check the official page'}</p>
              {!!o.tags?.length && <div className="mt-2 flex flex-wrap gap-1">{o.tags.map(t => <span key={t} className="rounded bg-white/10 px-2 py-0.5 text-xs text-slate-300">{t}</span>)}</div>}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                <a href={o.apply_url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-4 py-1.5 text-sm text-black">Official page ↗</a>
                <select value={saved[o.id] ?? ''} onChange={e => setStatus(o.id, e.target.value || null)}
                  className="rounded-full border border-white/20 bg-black px-3 py-1.5 text-sm">
                  <option value="">Save to tracker…</option>
                  {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {saved[o.id] && <button onClick={() => setStatus(o.id, null)} className="text-xs text-slate-400 underline">Remove</button>}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}