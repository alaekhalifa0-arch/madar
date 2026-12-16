'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Welcome() {
  const [done, setDone] = useState(false)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setShown(true), 300)
    const b = setTimeout(() => setDone(true), 15000) // safety if the video never ends
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center text-slate-100">
      <video src="/video/saturn.mp4" muted playsInline autoPlay preload="auto"
        onEnded={() => setDone(true)} onError={() => setDone(true)}
        className="fixed inset-0 -z-10 h-full w-full object-cover" />
      <div className="fixed inset-0 -z-10 bg-black/40" />
      <div className="fixed inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,.8))' }} />
      <div className={`transition-all duration-2000ms ${shown ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <p className="mb-3 text-xs uppercase tracking-[.4em] text-indigo-300">Welcome to</p>
        <h1 className="font-serif text-7xl tracking-[.15em] md:text-9xl">MADAR</h1>
        <p className="mt-4 italic text-slate-300">Your Universe. Your Community. Your Future.</p>
      </div>
      <Link href="/home"
        className={`mt-12 rounded-full bg-white px-9 py-3 font-medium text-black transition-all duration-1000 ${done ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}>
        Get started
      </Link>
    </main>
  )
}