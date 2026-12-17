'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Msg = { id: number; user_id: string; author_name: string | null; author_avatar: string | null; body: string; created_at: string }
type Club = { id: number; name: string; owner_id: string | null; status: string }

function Avatar({ name, src }: { name: string; src: string | null }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-400/30 text-sm">{name.trim().charAt(0).toUpperCase() || '?'}</span>
  )
}

export default function ClubChat({ clubId }: { clubId: number }) {
  const [uid, setUid] = useState<string | null>(null)
  const [club, setClub] = useState<Club | null>(null)
  const [member, setMember] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [ready, setReady] = useState(false)
  const [admin, setAdmin] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  const add = useCallback((m: Msg) => setMsgs(prev => (prev.some(x => x.id === m.id) ? prev : [...prev, m])), [])

  useEffect(() => {
    const sb = createClient()
    let channel: ReturnType<typeof sb.channel> | null = null
    let dead = false
    ;(async () => {
      const { data: s } = await sb.auth.getSession()
      const id = s.session?.user.id ?? null
      if (dead) return
      setUid(id)
      const { data: c } = await sb.from('clubs').select('id,name,owner_id,status').eq('id', clubId).maybeSingle()
      if (dead) return
      setClub(c as Club | null)
      if (!id || !c) { setReady(true); return }
      const { data: mm } = await sb.from('club_members').select('status').eq('club_id', clubId).eq('user_id', id).maybeSingle()
      const ok = mm?.status === 'member' && c.status === 'active'
      setMember(ok)
      if (ok) {
        const { data: list } = await sb.from('club_messages').select('*').eq('club_id', clubId).order('created_at', { ascending: false }).limit(100)
        if (dead) return
        setMsgs(((list ?? []) as Msg[]).reverse())
        channel = sb.channel(`club-${clubId}`)
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'club_messages', filter: `club_id=eq.${clubId}` }, p => add(p.new as Msg))
          .subscribe()
      }
      setReady(true)
    })()
    return () => { dead = true; if (channel) sb.removeChannel(channel) }
  }, [clubId, add])

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const body = text.trim()
    if (!body || !uid) return
    setText(''); setErr('')
    const { data, error } = await createClient().from('club_messages').insert({ club_id: clubId, user_id: uid, body }).select().single()
    if (error) { setErr(error.message); setText(body); return }
    add(data as Msg)
  }
  async function del(id: number) {
    const { error } = await createClient().from('club_messages').delete().eq('id', id)
    if (error) return setErr(error.message)
    setMsgs(p => p.filter(m => m.id !== id))
  }

  if (!ready) return <p className="mt-6 text-slate-400">Loading conversation…</p>
  if (!uid) return <p className="mt-6 text-slate-300"><Link href="/login" className="text-indigo-300 underline">Log in</Link> to join the conversation.</p>
  if (!club) return <p className="mt-6 text-slate-300">Club not found.</p>
  if (!member) return <p className="mt-6 text-slate-300">Members only. <Link href="/campus" className="text-indigo-300 underline">Back to Campus</Link> to join {club.name}.</p>

  const isOwner = club.owner_id === uid
  return (
    <div className="mt-4 flex h-[calc(100vh-15rem)] min-h-80 flex-col rounded-2xl border border-white/10 bg-white/5">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.length === 0 && <p className="text-sm text-slate-500">No messages yet. Say hello.</p>}
        {msgs.map(m => (
          <div key={m.id} className="flex gap-3">
            <Avatar name={m.author_name ?? ''} src={m.author_avatar} />
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <b>{m.author_name ?? 'Member'}</b>
                <span className="ml-2 text-xs text-slate-500">{new Date(m.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                {(m.user_id === uid || isOwner) && <button onClick={() => del(m.id)} className="ml-3 text-xs text-slate-500 underline">Delete</button>}
              </p>
              <p className="whitespace-pre-wrap break-words text-sm text-slate-200">{m.body}</p>
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      {err && <p className="px-4 pb-1 text-sm text-red-300">{err}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3">
        <input value={text} onChange={e => setText(e.target.value)} maxLength={2000} placeholder={`Message ${club.name}…`}
          className="flex-1 rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-sm outline-none focus:border-indigo-300" />
        <button className="rounded-full bg-white px-5 py-2 text-sm text-black">Send</button>
      </form>
    </div>
  )
}