'use client'
import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '@/components/AuthShell'
import { createClient } from '@/lib/supabase/client'

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

export default function Login() {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('')
    const f = new FormData(e.currentTarget)
    const { error } = await createClient().auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    setBusy(false)
    if (error) return setMsg(error.message)
    location.href = '/my-orbit'
  }

  return (
    <AuthShell title="Welcome back" sub="Return to your orbit."
      foot={<>New here? <Link href="/register" className="text-indigo-300">Create an account</Link></>}>
      <form className="space-y-3" onSubmit={onSubmit}>
        <input name="email" className={input} type="email" placeholder="Email" required />
        <input name="password" className={input} type="password" placeholder="Password" required />
        <button disabled={busy} className="w-full rounded-full bg-white py-3 font-medium text-black disabled:opacity-60">{busy ? 'Signing in…' : 'Log in'}</button>
        {msg && <p className="text-sm text-indigo-300">{msg}</p>}
      </form>
    </AuthShell>
  )
}