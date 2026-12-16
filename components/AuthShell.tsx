'use client'
import Link from 'next/link'
import type { ReactNode } from 'react'

export default function AuthShell({ title, sub, foot, children }: { title: string; sub: string; foot: ReactNode; children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10 text-slate-100">
      <video src="/video/saturn.mp4" muted loop playsInline autoPlay preload="auto"
        className="fixed inset-0 -z-10 h-full w-full object-cover" />
      <div className="fixed inset-0 -z-10 bg-black/55" />
      <div className="fixed inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.8))' }} />
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-black/45 p-8 backdrop-blur-xl">
        <Link href="/home" className="text-xs uppercase tracking-[.3em] text-indigo-300">← MADAR</Link>
        <h1 className="mt-3 font-serif text-4xl">{title}</h1>
        <p className="mb-6 mt-1 text-slate-300">{sub}</p>
        {children}
        <p className="mt-6 text-sm text-slate-400">{foot}</p>
      </div>
    </main>
  )
}