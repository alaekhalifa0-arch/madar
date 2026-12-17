'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import ClubsPanel from './ClubsPanel'

type Club = { id: number; name: string; topic: string | null; description: string | null }
type Crew = { id: number; owner_id: string; owner_name: string | null; title: string; idea: string; skills: string[] | null; positions: number; filled: number }
type App = { id: number; crew_id: number; user_id: string; applicant_name: string | null; applicant_skills: string[] | null; message: string | null; status: string }
type Result = { error: { message: string } | null }

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'
const chip = 'rounded bg-white/10 px-2 py-0.5 text-xs text-slate-300'

export default function CampusBoard() {
  const [tab, setTab] = useState<'clubs' | 'crews'>('clubs')
  const [uid, setUid] = useState<string | null>(null)
  const [me, setMe] = useState<{ full_name: string | null; skills: string[] | null } | null>(null)
  const [clubs, setClubs] = useState<Club[]>([])
  const [members, setMembers] = useState<{ club_id: number; user_id: string }[]>([])
  const [crews, setCrews] = useState<Crew[]>([])
  const [apps, setApps] = useState<App[]>([])
  const [form, setForm] = useState(false)
  const [applyTo, setApplyTo] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const sb = createClient()
    const { data: s } = await sb.auth.getSession()
    const id = s.session?.user.id ?? null
    setUid(id)
    const [c, m, cr] = await Promise.all([
      sb.from('clubs').select('*').order('name'),
      sb.from('club_members').select('club_id,user_id'),
      sb.from('crews').select('*').order('created_at', { ascending: false }),
    ])
    const e = c.error ?? m.error ?? cr.error
    if (e) setMsg(e.message)
    setClubs((c.data ?? []) as Club[]); setMembers(m.data ?? []); setCrews((cr.data ?? []) as Crew[])
    if (id) {
      const [a, p] = await Promise.all([
        sb.from('crew_applications').select('*').order('created_at'),
        sb.from('profiles').select('full_name,skills').eq('id', id).maybeSingle(),
      ])
      setApps((a.data ?? []) as App[]); setMe(p.data)
    } else { setApps([]); setMe(null) }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const need = () => { if (!uid) { location.href = '/login'; return false } return true }
  async function run(p: PromiseLike<Result>) {
    const { error } = await p
    setMsg(error ? error.message : '')
    await load()
  }
  const sb = () => createClient()

  const join = (id: number) => need() && run(sb().from('club_members').insert({ club_id: id, user_id: uid }))
  const leave = (id: number) => run(sb().from('club_members').delete().eq('club_id', id).eq('user_id', uid!))

  async function createCrew(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!need()) return
    const f = new FormData(e.currentTarget)
    setForm(false)
    await run(sb().from('crews').insert({
      owner_id: uid, owner_name: me?.full_name || 'MADAR student',
      title: String(f.get('title')), idea: String(f.get('idea')),
      skills: String(f.get('skills')).split(',').map(x => x.trim()).filter(Boolean),
      positions: Number(f.get('positions')) || 1,
    }))
  }
  async function apply(e: React.FormEvent<HTMLFormElement>, crewId: number) {
    e.preventDefault(); if (!need()) return
    const f = new FormData(e.currentTarget)
    setApplyTo(null)
    await run(sb().from('crew_applications').insert({
      crew_id: crewId, user_id: uid, applicant_name: me?.full_name || 'MADAR student',
      applicant_skills: me?.skills ?? [], message: String(f.get('message')),
    }))
  }
  const decide = (id: number, status: string) => run(sb().from('crew_applications').update({ status }).eq('id', id))
  const withdraw = (id: number) => run(sb().from('crew_applications').delete().eq('id', id))
  const closeCrew = (id: number) => run(sb().from('crews').delete().eq('id', id))

  return (
    <div>
      <div className="flex gap-2">
        {(['clubs', 'crews'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full border border-white/20 px-5 py-2 text-sm capitalize ${tab === t ? 'bg-white text-black' : 'hover:bg-white/10'}`}>{t}</button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm text-red-300">{msg}</p>}
      {loading && <p className="mt-6 text-slate-400">Loading campus…</p>}
      {!uid && !loading && <p className="mt-3 text-sm text-slate-400"><a href="/login" className="text-indigo-300 underline">Log in</a> to join clubs and crews.</p>}

      {tab === 'clubs' && <ClubsPanel />}

      {tab === 'crews' && (
        <div className="mt-6">
          <button onClick={() => (need() ? setForm(f => !f) : null)} className="rounded-full bg-white px-5 py-2 text-sm text-black">{form ? 'Cancel' : '+ Create a Crew'}</button>
          {form && (
            <form onSubmit={createCrew} className="mt-4 max-w-xl space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <input name="title" className={input} placeholder="Project title (e.g. Mars rover for the challenge)" required />
              <textarea name="idea" className={input} rows={3} placeholder="Describe the idea and what you want to build" required />
              <input name="skills" className={input} placeholder="Skills needed, separated by commas (Python, Electronics)" />
              <input name="positions" type="number" min={1} max={20} defaultValue={3} className={input} placeholder="Open positions" />
              <button className="rounded-full bg-white px-6 py-2 text-black">Publish Crew</button>
            </form>
          )}
          {!loading && crews.length === 0 && <p className="mt-6 text-slate-400">No crews yet. Be the first to publish an idea.</p>}
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {crews.map(c => {
              const mine = c.owner_id === uid
              const myApp = apps.find(a => a.crew_id === c.id && a.user_id === uid)
              const full = c.filled >= c.positions
              const incoming = mine ? apps.filter(a => a.crew_id === c.id) : []
              return (
                <article key={c.id} className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-serif text-2xl">{c.title}</h3>
                  <p className="text-sm text-slate-400">by {c.owner_name ?? 'a student'} · {c.filled}/{c.positions} spots filled{full ? ' · Full' : ''}</p>
                  <p className="mt-3 text-sm text-slate-300">{c.idea}</p>
                  {!!c.skills?.length && <div className="mt-3 flex flex-wrap gap-1">{c.skills.map(s => <span key={s} className={chip}>{s}</span>)}</div>}

                  {!mine && (
                    <div className="mt-4">
                      {myApp ? (
                        <div className="flex items-center gap-3 text-sm">
                          <span className={myApp.status === 'accepted' ? 'text-emerald-300' : myApp.status === 'rejected' ? 'text-red-300' : 'text-amber-300'}>Your application: {myApp.status}</span>
                          {myApp.status === 'pending' && <button onClick={() => withdraw(myApp.id)} className="text-xs text-slate-400 underline">Withdraw</button>}
                        </div>
                      ) : applyTo === c.id ? (
                        <form onSubmit={e => apply(e, c.id)} className="space-y-2">
                          <textarea name="message" rows={2} className={input} placeholder="Why do you want to join, and what can you bring?" required />
                          <button className="rounded-full bg-white px-5 py-1.5 text-sm text-black">Send application</button>
                        </form>
                      ) : (
                        <button disabled={full} onClick={() => (need() ? setApplyTo(c.id) : null)} className="rounded-full bg-white px-5 py-1.5 text-sm text-black disabled:opacity-40">{full ? 'Crew is full' : 'Apply to join'}</button>
                      )}
                    </div>
                  )}

                  {mine && (
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                      <p className="text-xs uppercase tracking-widest text-indigo-300">Your crew · applications ({incoming.length})</p>
                      {incoming.length === 0 && <p className="text-sm text-slate-500">No applications yet.</p>}
                      {incoming.map(a => (
                        <div key={a.id} className="rounded-lg bg-white/5 p-3 text-sm">
                          <p><b>{a.applicant_name}</b> <span className="text-slate-400">· {a.status}</span></p>
                          {!!a.applicant_skills?.length && <p className="text-xs text-slate-400">Skills: {a.applicant_skills.join(', ')}</p>}
                          <p className="mt-1 text-slate-300">{a.message}</p>
                          <div className="mt-2 flex gap-2">
                            <button onClick={() => decide(a.id, 'accepted')} disabled={a.status === 'accepted'} className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs text-emerald-200 disabled:opacity-40">Accept</button>
                            <button onClick={() => decide(a.id, 'rejected')} disabled={a.status === 'rejected'} className="rounded-full bg-red-400/20 px-3 py-1 text-xs text-red-200 disabled:opacity-40">Reject</button>
                          </div>
                        </div>
                      ))}
                      <button onClick={() => closeCrew(c.id)} className="text-xs text-slate-500 underline">Delete this crew</button>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}