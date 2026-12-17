'use client'
import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '@/components/AuthShell'
import { createClient } from '@/lib/supabase/client'

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

export default function Register() {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('')
    const f = new FormData(e.currentTarget)
    const { data, error } = await createClient().auth.signUp({
      email: String(f.get('email')),
      password: String(f.get('password')),
      options: {
        data: { full_name: String(f.get('name')), university: String(f.get('university')), field: String(f.get('field')) },
        emailRedirectTo: `${location.origin}/my-orbit`,
      },
    })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (data.session) location.href = '/my-orbit'
    else setMsg('Check your email to confirm your account, then log in.')
  }

  return (
    <AuthShell title="Join MADAR" sub="Create your orbit and start exploring."
      foot={<>Already a member? <Link href="/login" className="text-indigo-300">Log in</Link></>}>
      <form className="space-y-3" onSubmit={onSubmit}>
        <input name="name" className={input} placeholder="Full name" required />
        <input name="email" className={input} type="email" placeholder="Email" required />
        <input name="password" className={input} type="password" placeholder="Password (8+ characters)" minLength={8} required />
        <input name="university" className={input} placeholder="University" />
        <input name="field" className={input} placeholder="Field of study" />
        <button disabled={busy} className="w-full rounded-full bg-white py-3 font-medium text-black disabled:opacity-60">{busy ? 'Creating…' : 'Create account'}</button>
        {msg && <p className="text-sm text-indigo-300">{msg}</p>}
      </form>
    </AuthShell>
  )
}