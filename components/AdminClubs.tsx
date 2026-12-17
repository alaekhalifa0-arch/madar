'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Club = {
  id: number; name: string; topic: string | null; description: string | null; owner_name: string | null
  join_mode: string; status: string; verified: boolean; review_note: string | null; created_at: string
}
const TABS = ['pending', 'active', 'suspended', 'rejected', 'archived'] as const

export default function AdminClubs() {
  const [admin, setAdmin] = useState<boolean | null>(null)
  const [clubs, setClubs] = useState<Club[]>([])
  const [tab, setTab] = useState<(typeof TABS)[number]>('pending')
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const sb = createClient()
    const { data: isAdmin } = await sb.rpc('is_admin')
    setAdmin(!!isAdmin)
    if (!isAdmin) return
    const { data, error } = await sb.from('clubs').select('*').order('created_at', { ascending: false })
    if (error) setMsg(error.message)
    setClubs((data ?? []) as Club[])
  }, [])
  useEffect(() => { load() }, [load])

  async function review(c: Club, status: string, verified?: boolean) {
    let note: string | null = status === 'active' || status === 'archived' ? null : c.review_note
    if (status === 'rejected' || status === 'suspended') {
      note = prompt('Reason (shown to the club owner):')
      if (note === null) return
    }
    const { error } = await createClient().rpc('admin_review_club', {
      p_id: c.id, p_status: status, p_note: note, p_verified: verified ?? null,
    })
    setMsg(error ? error.message : '')
    await load()
  }

  if (admin === null) return <p className="mt-6 text-slate-400">Checking access…</p>
  if (!admin) return <p className="mt-6 text-slate-300">Admins only.</p>

  const shown = clubs.filter(c => c.status === tab)
  const btn = 'rounded-full border border-white/25 px-4 py-1.5 text-sm hover:bg-white/10'
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full border border-white/20 px-4 py-1.5 text-sm capitalize ${tab === t ? 'bg-white text-black' : 'hover:bg-white/10'}`}>
            {t} ({clubs.filter(c => c.status === t).length})
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm text-red-300">{msg}</p>}
      {shown.length === 0 && <p className="mt-6 text-slate-400">Nothing here.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {shown.map(c => (
          <article key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="font-serif text-2xl">{c.name} {c.verified && <span className="text-sm text-emerald-300">✓ Verified</span>}</h3>
            <p className="text-xs text-slate-500">{c.topic} · {c.join_mode} · by {c.owner_name ?? 'unknown'} · {c.created_at.slice(0, 10)}</p>
            <p className="mt-2 text-sm text-slate-300">{c.description}</p>
            {c.review_note && <p className="mt-2 text-xs text-amber-200">Note: {c.review_note}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {c.status === 'pending' && <>
                <button onClick={() => review(c, 'active')} className="rounded-full bg-emerald-400/20 px-4 py-1.5 text-sm text-emerald-200">Approve</button>
                <button onClick={() => review(c, 'rejected')} className="rounded-full bg-red-400/20 px-4 py-1.5 text-sm text-red-200">Reject</button>
              </>}
              {c.status === 'active' && <>
                <button onClick={() => review(c, 'active', !c.verified)} className={btn}>{c.verified ? 'Remove Verified' : 'Mark Verified'}</button>
                <button onClick={() => review(c, 'suspended')} className={btn}>Suspend</button>
              </>}
              {(c.status === 'suspended' || c.status === 'rejected' || c.status === 'archived') &&
                <button onClick={() => review(c, 'active')} className={btn}>Reinstate</button>}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}