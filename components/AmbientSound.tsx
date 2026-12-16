'use client'
import { useEffect, useRef, useState } from 'react'
// >>> PUT YOUR FILE HERE: /public/audio/ambient.mp3 <<<
const SRC = '/audio/ambient.mp3', VOL = 0.35
export default function AmbientSound() {
  const a = useRef<HTMLAudioElement>(null!), [on, setOn] = useState(false), fade = useRef<number | undefined>(undefined)
  const to = (v: number, end?: () => void) => {
    clearInterval(fade.current)
    fade.current = window.setInterval(() => {
      const d = v - a.current.volume
      if (Math.abs(d) < 0.03) { a.current.volume = v; clearInterval(fade.current); end?.() } else a.current.volume += Math.sign(d) * 0.02
    }, 40)
  }
  const play = () => { a.current.volume = 0; a.current.play().then(() => { setOn(true); to(VOL) }).catch(() => {}) }
  const stop = () => to(0, () => { a.current.pause(); setOn(false) })
  useEffect(() => { // browsers block autoplay: start on the first click/tap/key unless the user muted before
    if (localStorage.getItem('madar-muted') === '1') return
    const go = () => play(); addEventListener('pointerdown', go, { once: true }); addEventListener('keydown', go, { once: true })
    const vis = () => (document.hidden ? a.current.pause() : on && a.current.play())
    document.addEventListener('visibilitychange', vis)
    return () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); document.removeEventListener('visibilitychange', vis) }
  }, []) // eslint-disable-line
  return (<>
    <audio ref={a} src={SRC} loop preload="auto" />
    <button aria-label={on ? 'Mute sound' : 'Play sound'} onClick={() => { if (on) { localStorage.setItem('madar-muted', '1'); stop() } else { localStorage.removeItem('madar-muted'); play() } }}
      className="fixed bottom-4 left-4 z-40 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs text-slate-300 backdrop-blur hover:text-white">
      {on ? '🔊 Sound on' : '🔇 Sound off'}</button>
  </>)
}
