'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Me = { name: string; avatar: string | null }

function Avatar({ name, src }: { name: string; src: string | null }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-7 w-7 rounded-full object-cover" />
  ) : (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-400/30 text-xs font-medium text-white">
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

export default function AuthLinks() {
  const [me, setMe] = useState<Me | null | undefined>(undefined) // undefined = loading, null = signed out
  const [admin, setAdmin] = useState(false)
  const load = useCallback(async () => {
    const sb = createClient()
    const { data } = await sb.auth.getSession()
    const user = data.session?.user
    if (!user) return setMe(null)
    const { data: p } = await sb.from('profiles').select('full_name,avatar_url').eq('id', user.id).maybeSingle()
    const { data: a } = await sb.rpc('is_admin'); setAdmin(!!a)
    setMe({ name: p?.full_name || user.email?.split('@')[0] || 'Me', avatar: p?.avatar_url ?? null })
  }, [])

  useEffect(() => {
    load()
    const { data: sub } = createClient().auth.onAuthStateChange(() => { setTimeout(load, 0) })
    const refresh = () => load()
    window.addEventListener('profile-updated', refresh)
    return () => { sub.subscription.unsubscribe(); window.removeEventListener('profile-updated', refresh) }
  }, [load])

  if (me === undefined) return null
  if (me === null) {
    return (
      <>
        <a href="/login" className="px-3 py-1 text-slate-300">Log in</a>
        <a href="/register" className="rounded-full bg-white px-3 py-1 text-black">Register</a>
      </>
    )
  }
  return (
    <>
      {admin && <a href="/admin/clubs" className="px-3 py-1 text-amber-200">Review</a>}
      <a href="/my-orbit" title={me.name} className="flex items-center gap-2 rounded-full bg-white/10 py-0.5 pl-0.5 pr-3 text-white hover:bg-white/20">
        <Avatar name={me.name} src={me.avatar} />
        <span className="max-w-[8rem] truncate">{me.name.split(' ')[0]}</span>
      </a>
      <button onClick={async () => { await createClient().auth.signOut(); location.href = '/home' }} className="px-3 py-1 text-slate-300">Sign out</button>
    </>
  )
}