'use client'
import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '@/components/AuthShell'

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

export default function Login() {
  const [msg, setMsg] = useState('')
  return (
    <AuthShell title="Welcome back" sub="Return to your orbit."
      foot={<>New here? <Link href="/register" className="text-indigo-300">Create an account</Link></>}>
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); setMsg('Form works. Supabase login will be connected next.') }}>
        <input className={input} type="email" placeholder="Email" required />
        <input className={input} type="password" placeholder="Password" required />
        <button className="w-full rounded-full bg-white py-3 font-medium text-black">Log in</button>
        {msg && <p className="text-sm text-indigo-300">{msg}</p>}
      </form>
    </AuthShell>
  )
}