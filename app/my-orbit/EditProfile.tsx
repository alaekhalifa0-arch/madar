'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

type P = { full_name?: string | null; university?: string | null; field?: string | null; skills?: string[] | null } | null

export default function EditProfile({ id, p }: { id: string; p: P }) {
  const router = useRouter()
  const [open, setOpen] = useState(!p?.full_name)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('')
    const f = new FormData(e.currentTarget)
    const skills = String(f.get('skills')).split(',').map(s => s.trim()).filter(Boolean)
    const { error } = await createClient().from('profiles').upsert({
      id, full_name: String(f.get('name')), university: String(f.get('university')),
      field: String(f.get('field')), skills,
    })
    setBusy(false)
    if (error) return setMsg(error.message)
    setOpen(false); router.refresh()
  }

  if (!open) return <button onClick={() => setOpen(true)} className="mt-6 rounded-full border border-white/25 px-5 py-2 text-sm hover:bg-white/10">Edit profile</button>
  return (
    <form onSubmit={save} className="mt-6 max-w-xl space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
      <input name="name" defaultValue={p?.full_name ?? ''} className={input} placeholder="Full name" required />
      <input name="university" defaultValue={p?.university ?? ''} className={input} placeholder="University" />
      <input name="field" defaultValue={p?.field ?? ''} className={input} placeholder="Field of study" />
      <input name="skills" defaultValue={p?.skills?.join(', ') ?? ''} className={input} placeholder="Skills, separated by commas (Python, IoT, Networks)" />
      <div className="flex gap-2">
        <button disabled={busy} className="rounded-full bg-white px-6 py-2 text-black disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
        {p?.full_name && <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-white/25 px-6 py-2">Cancel</button>}
      </div>
      {msg && <p className="text-sm text-red-300">{msg}</p>}
    </form>
  )
}