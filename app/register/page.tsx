'use client'
import Link from 'next/link'
import { useState } from 'react'
import AuthShell from '@/components/AuthShell'

const input = 'w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-300'

export default function Register() {
  const [msg, setMsg] = useState('')
  return (
    <AuthShell title="Join MADAR" sub="Create your orbit and start exploring."
      foot={<>Already a member? <Link href="/login" className="text-indigo-300">Log in</Link></>}>
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); setMsg('Form works. Supabase signup will be connected next.') }}>
        <input className={input} placeholder="Full name" required />
        <input className={input} type="email" placeholder="Email" required />
        <input className={input} type="password" placeholder="Password (8+ characters)" minLength={8} required />
        <input className={input} placeholder="University" />
        <input className={input} placeholder="Field of study" />
        <button className="w-full rounded-full bg-white py-3 font-medium text-black">Create account</button>
        {msg && <p className="text-sm text-indigo-300">{msg}</p>}
      </form>
    </AuthShell>
  )
}