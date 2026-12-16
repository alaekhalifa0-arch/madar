'use client'
import { useEffect, useRef } from 'react'
// Real-meteor look: tiny hot core + long tapering tail that follows the real path of the mouse.
export default function ShootingCursor() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || !matchMedia('(pointer:fine)').matches) return
    const x = cv.getContext('2d')
    if (!x) return
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
    document.documentElement.classList.add('no-cursor')
    const path: { x: number; y: number; t: number }[] = []
    let raf = 0, dead = false
    const rs = () => { cv.width = innerWidth; cv.height = innerHeight }
    rs()
    const mv = (e: PointerEvent) => path.push({ x: e.clientX, y: e.clientY, t: performance.now() })
    addEventListener('resize', rs)
    addEventListener('pointermove', mv)
    const draw = (now: number) => {
      if (dead) return
      raf = requestAnimationFrame(draw)
      x.clearRect(0, 0, cv.width, cv.height)
      while (path.length && now - path[0].t > (reduce ? 0 : 420)) path.shift()
      if (!path.length) return
      for (let i = 1; i < path.length; i++) { // tapered tail
        const age = 1 - (now - path[i].t) / 420, w = Math.max(0.2, age * 2.2)
        x.strokeStyle = `rgba(${200 + 55 * age},${210 + 40 * age},255,${age * 0.8})`
        x.lineWidth = w; x.lineCap = 'round'
        x.beginPath(); x.moveTo(path[i - 1].x, path[i - 1].y); x.lineTo(path[i].x, path[i].y); x.stroke()
      }
      const h = path[path.length - 1], f = 0.85 + 0.15 * Math.sin(now / 90)
      const g = x.createRadialGradient(h.x, h.y, 0, h.x, h.y, 10 * f)
      g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.25, 'rgba(255,225,170,.6)'); g.addColorStop(1, 'rgba(150,170,255,0)')
      x.fillStyle = g; x.beginPath(); x.arc(h.x, h.y, 10 * f, 0, 7); x.fill()
    }
    raf = requestAnimationFrame(draw)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', mv)
      removeEventListener('resize', rs)
      document.documentElement.classList.remove('no-cursor')
    }
  }, [])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50" />
}