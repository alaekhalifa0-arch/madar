'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Club = {
  id: number; name: string; topic: string | null; description: string | null
  owner_id: string | null; owner_name: string | null; join_mode: 'open' | 'approval'
  status: 'pending' | 'active' | 'rejected' | 'suspended' | 'archived'; verified: boolean; review_note: string | null
}
type Mem = { club_id: number; user_id: string; status: 'pending' | 'member' | 'rejected'; member_name: string | null; message: string | null }
type Result = { error: { message: string } | null }

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

export default function ClubsPanel() {
  const [uid, setUid] = useState<string | null>(null)
  const [myName, setMyName] = useState('MADAR student')
  const [clubs, setClubs] = useState<Club[]>([])
  const [mems, setMems] = useState<Mem[]>([])
  const [form, setForm] = useState(false)
  const [reqFor, setReqFor] = useState<number | null>(null)
  const [manage, setManage] = useState<number | null>(null)
  const [onlyMine, setOnlyMine] = useState(false)
  const [msg, setMsg] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(true)
  const [admin, setAdmin] = useState(false)

  const load = useCallback(async () => {
    const sb = createClient()
    const { data: s } = await sb.auth.getSession()
    const id = s.session?.user.id ?? null
    setUid(id)
    if (id) { const { data: a } = await sb.rpc('is_admin'); setAdmin(!!a) }
    const [c, m] = await Promise.all([
      sb.from('clubs').select('*').order('name'),
      sb.from('club_members').select('club_id,user_id,status,member_name,message'),
    ])
    const e = c.error ?? m.error
    if (e) setMsg(e.message)
    setClubs((c.data ?? []) as Club[]); setMems((m.data ?? []) as Mem[])
    if (id) {
      const { data: p } = await sb.from('profiles').select('full_name').eq('id', id).maybeSingle()
      if (p?.full_name) setMyName(p.full_name)
    }
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const need = () => { if (!uid) { location.href = '/login'; return false } return true }
  async function run(p: PromiseLike<Result>) {
    setInfo('')
    const { error } = await p
    setMsg(error ? error.message : '')
    await load()
    return error ? error.message : null
  }
  const sb = () => createClient()

  async function createClub(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!need()) return
    const f = new FormData(e.currentTarget)
    setForm(false)
    const err = await run(sb().from('clubs').insert({
      owner_id: uid, owner_name: myName, name: String(f.get('name')), topic: String(f.get('topic')),
      description: String(f.get('description')), join_mode: String(f.get('mode')),
    }))
    if (err?.includes('row-level security')) setMsg('You can have at most 2 clubs waiting for approval.')
    else if (!err) setInfo('Club submitted. An admin will review it. Until then only you can see it.')
  }
  const join = (c: Club) => need() && run(sb().from('club_members').insert({ club_id: c.id, user_id: uid, status: 'member', member_name: myName }))
  async function request(e: React.FormEvent<HTMLFormElement>, c: Club) {
    e.preventDefault(); if (!need()) return
    const f = new FormData(e.currentTarget)
    setReqFor(null)
    await run(sb().from('club_members').insert({ club_id: c.id, user_id: uid, status: 'pending', member_name: myName, message: String(f.get('message')) }))
  }
  const leave = (clubId: number, userId: string) => run(sb().from('club_members').delete().eq('club_id', clubId).eq('user_id', userId))
  const decide = (clubId: number, userId: string, status: string) => run(sb().from('club_members').update({ status }).eq('club_id', clubId).eq('user_id', userId))
  const archive = (id: number) => {
    if (!confirm('Archive this club? It will disappear for everyone, but the data is kept.')) return
    return run(sb().rpc('archive_my_club', { p_id: id }))
  }

  const visible = clubs.filter(c => c.status !== 'archived' &&
    (!onlyMine || mems.some(m => m.club_id === c.id && m.user_id === uid && m.status === 'member')))

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={() => (need() ? setForm(f => !f) : null)} className="rounded-full bg-white px-5 py-2 text-sm text-black">{form ? 'Cancel' : '+ Create a club'}</button>
        <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={onlyMine} onChange={e => setOnlyMine(e.target.checked)} /> My clubs only</label>
      </div>
      {form && (
        <form onSubmit={createClub} className="mt-4 max-w-xl space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
          <input name="name" className={input} placeholder="Club name" required />
          <input name="topic" className={input} placeholder="Topic (Robotics, AI, Astronomy…)" />
          <textarea name="description" rows={3} className={input} placeholder="What is this club about?" required />
          <select name="mode" className={`${input} bg-black`} defaultValue="approval">
            <option value="approval">Approval required: I choose who joins</option>
            <option value="open">Open: anyone can join instantly</option>
          </select>
          <p className="text-xs text-slate-400">A MADAR admin reviews every new club before it appears for everyone.</p>
          <button className="rounded-full bg-white px-6 py-2 text-black">Submit for approval</button>
        </form>
      )}
      {info && <p className="mt-3 text-sm text-indigo-300">{info}</p>}
      {msg && <p className="mt-3 text-sm text-red-300">{msg}</p>}
      {loading && <p className="mt-6 text-slate-400">Loading clubs…</p>}
      {!uid && !loading && <p className="mt-3 text-sm text-slate-400"><a href="/login" className="text-indigo-300 underline">Log in</a> to join or create clubs.</p>}
      {!loading && visible.length === 0 && <p className="mt-6 text-slate-400">No clubs to show.</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map(c => {
          const list = mems.filter(m => m.club_id === c.id)
          const members = list.filter(m => m.status === 'member')
          const pending = list.filter(m => m.status === 'pending')
          const my = list.find(m => m.user_id === uid)
          const isOwner = !!uid && (c.owner_id === uid || (admin && !c.owner_id))
          return (
            <article key={c.id} className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex flex-wrap gap-2 text-xs">
                {c.topic && <span className="rounded-full border border-indigo-300/40 px-2 py-0.5 text-indigo-300">{c.topic}</span>}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-300">{c.join_mode === 'open' ? 'Open' : 'Approval required'}</span>
                {c.verified && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-300">✓ Verified</span>}
              </div>
              <h3 className="mt-2 font-serif text-2xl">{c.name}</h3>
              <p className="text-xs text-slate-500">{c.owner_name ? `Run by ${c.owner_name}` : 'MADAR community'}</p>
              <p className="mt-2 text-sm text-slate-300">{c.description}</p>
              {c.status !== 'active' && (
                <p className="mt-2 rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                  {c.status === 'pending' ? (isOwner ? 'Waiting for admin approval. Only you can see this club.' : 'Pending review. Visible to admins only.')
                    : c.status === 'rejected' ? `Not approved${c.review_note ? `: ${c.review_note}` : '.'}`
                    : `Suspended by an admin${c.review_note ? `: ${c.review_note}` : '.'}`}
                </p>
              )}

              <div className="mt-auto pt-4">
                <p className="mb-2 text-sm text-slate-400">{members.length} member{members.length === 1 ? '' : 's'}</p>
                {c.status === 'active' && (my?.status === 'member' || isOwner) && (
                  <a href={`/campus/clubs/${c.id}`} className="mb-2 mr-2 inline-block rounded-full bg-indigo-400/20 px-4 py-1.5 text-sm text-indigo-200">Open chat</a>
                )}
                {isOwner ? (
                  <button onClick={() => setManage(manage === c.id ? null : c.id)} className="rounded-full border border-white/25 px-4 py-1.5 text-sm hover:bg-white/10">
                    Manage{pending.length ? ` · ${pending.length} request${pending.length === 1 ? '' : 's'}` : ''}
                  </button>
                ) : c.status !== 'active' ? (
                  <span className="text-sm text-slate-500">Not open to members</span>
                ) : my?.status === 'member' ? (
                  <button onClick={() => leave(c.id, uid!)} className="rounded-full border border-white/25 px-4 py-1.5 text-sm hover:bg-white/10">Leave</button>
                ) : my?.status === 'pending' ? (
                  <div className="flex items-center gap-3 text-sm"><span className="text-amber-300">Request pending</span><button onClick={() => leave(c.id, uid!)} className="text-xs text-slate-400 underline">Withdraw</button></div>
                ) : my?.status === 'rejected' ? (
                  <span className="text-sm text-red-300">Your request was declined</span>
                ) : c.join_mode === 'open' ? (
                  <button onClick={() => join(c)} className="rounded-full bg-white px-4 py-1.5 text-sm text-black">Join</button>
                ) : reqFor === c.id ? (
                  <form onSubmit={e => request(e, c)} className="space-y-2">
                    <textarea name="message" rows={2} className={input} placeholder="Tell the organizer why you want to join" required />
                    <button className="rounded-full bg-white px-4 py-1.5 text-sm text-black">Send request</button>
                  </form>
                ) : (
                  <button onClick={() => (need() ? setReqFor(c.id) : null)} className="rounded-full bg-white px-4 py-1.5 text-sm text-black">Request to join</button>
                )}
              </div>

              {isOwner && manage === c.id && (
                <div className="mt-4 space-y-3 border-t border-white/10 pt-3 text-sm">
                  <p className="text-xs uppercase tracking-widest text-indigo-300">Requests ({pending.length})</p>
                  {pending.length === 0 && <p className="text-slate-500">No pending requests.</p>}
                  {pending.map(m => (
                    <div key={m.user_id} className="rounded-lg bg-white/5 p-3">
                      <p><b>{m.member_name ?? 'Student'}</b></p>
                      <p className="mt-1 text-slate-300">{m.message}</p>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => decide(c.id, m.user_id, 'member')} className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs text-emerald-200">Accept</button>
                        <button onClick={() => decide(c.id, m.user_id, 'rejected')} className="rounded-full bg-red-400/20 px-3 py-1 text-xs text-red-200">Reject</button>
                      </div>
                    </div>
                  ))}
                  <p className="pt-1 text-xs uppercase tracking-widest text-indigo-300">Members</p>
                  {members.map(m => (
                    <div key={m.user_id} className="flex items-center justify-between">
                      <span>{m.member_name ?? 'Student'}{m.user_id === uid ? ' (you)' : ''}</span>
                      {m.user_id !== uid && <button onClick={() => leave(c.id, m.user_id)} className="text-xs text-slate-400 underline">Remove</button>}
                    </div>
                  ))}
                  {c.owner_id && <button onClick={() => archive(c.id)} className="text-xs text-slate-500 underline">Archive this club</button>}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}