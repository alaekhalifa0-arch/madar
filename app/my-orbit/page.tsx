import Link from 'next/link'
import EditProfile from './EditProfile'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import SignOut from './SignOut.tsx'
import AvatarUpload from './AvatarUpload'

export default function MyOrbitPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-black text-slate-400">Loading your orbit…</main>}>
      <Orbit />
    </Suspense>
  )
}

const SECTIONS = [
  ['Skills', 'Add your technical skills.'],
  ['Learning paths', 'Completed Academy paths will appear here.'],
  ['Missions', 'Challenges you finish become portfolio entries.'],
  ['Projects', 'Publish what you build with your Crew.'],
  ['Badges', 'Earned for real, completed activity.'],
  ['Saved opportunities', 'Internships, hackathons and scholarships you track.'],
]

async function Orbit() {
  await connection()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/login')
  const { data: p } = await supabase.from('profiles').select('*').eq('id', data.claims.sub).single()

  return (
    <main className="min-h-screen bg-black px-[7vw] py-20 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/home" className="text-xs uppercase tracking-[.3em] text-indigo-300">← MADAR</Link>
        <SignOut />
      </div>
      <AvatarUpload id={data.claims.sub} url={p?.avatar_url ?? null} name={p?.full_name ?? ''} />
      <h1 className="mt-6 font-serif text-5xl">{p?.full_name || 'Explorer'}</h1>
      <p className="mt-2 text-slate-300">
        {[p?.field, p?.university].filter(Boolean).join(' · ') || 'Add your field and university'} ·{' '}
        <span className="rounded-full border border-indigo-300/40 px-3 py-0.5 text-sm text-indigo-300">{p?.level ?? 'Cadet'}</span>
      </p>
      <EditProfile id={data.claims.sub} p={p} />
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map(([t, d]) => (
          <section key={t} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-serif text-2xl">{t}</h2>
            <p className="mt-2 text-sm text-slate-400">{t === 'Skills' && p?.skills?.length ? p.skills.join(', ') : d}</p>
          </section>
        ))}
      </div>
    </main>
  )
}