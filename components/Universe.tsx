'use client'
import { Stars, Sparkles } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { PLANETS } from '@/lib/planets'

type Reg = (i: number, g: THREE.Group) => void
const V = THREE.Vector3
const ORBIT_POS = new V(0, 0, 100) // My Orbit personal planet

// Tries each url in order; logs an error (no crash) if none exists.
function useSafeTexture(urls: string | string[]) {
  const key = Array.isArray(urls) ? urls.join('|') : urls
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()
    const list = key.split('|')
    setTexture(null)

    const loadTexture = (index: number) => {
      if (index >= list.length) {
        console.error('Failed to load texture. Tried:', list)
        return
      }
      loader.load(
        list[index],
        loaded => {
          if (cancelled) { loaded.dispose(); return }
          loaded.colorSpace = THREE.SRGBColorSpace
          loaded.anisotropy = 8
          setTexture(loaded)
        },
        undefined,
        () => loadTexture(index + 1)
      )
    }
    loadTexture(0)
    return () => { cancelled = true }
  }, [key])

  return texture
}

// "2k_mars.jpg" -> also tries 8k_/4k_/2k_ versions of the same name
const variants = (file: string) => {
  const base = file.replace(/^\d+k_/, '')
  return [`/textures/${file}`, ...['8k_', '4k_', '2k_'].map(p => `/textures/${p}${base}`)].filter((v, i, a) => a.indexOf(v) === i)
}

// Soft atmosphere glow. SPREAD = total halo width as a multiple of the planet's diameter.
// 2.2 = thin glow, 2.6 = medium, 3.4 = the big one you had.
const SPREAD = 1.07
function Halo({ size, color, opacity = 0.4 }: { size: number; color: string; opacity?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!
    const edge = 1 / SPREAD // where the planet's edge sits inside the sprite (0 = centre, 1 = outer rim)
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(Math.max(0, edge - 0.03), 'rgba(255,255,255,0)')
    g.addColorStop(edge, 'rgba(255,255,255,0.45)')
    g.addColorStop(edge + (1 - edge) * 0.4, 'rgba(255,255,255,0.1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g
    x.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <sprite scale={[size * 2 * SPREAD, size * 2 * SPREAD, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  )
}

function SaturnRing({ size }: { size: number }) {
  const map = useSafeTexture(variants('2k_saturn_ring_alpha.png'))
  const geo = useRef<THREE.RingGeometry>(null)
  useEffect(() => {
    if (!geo.current) return
    const p = geo.current.attributes.position, uv = geo.current.attributes.uv, v = new V()
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.length() - size * 1.3) / size, 1) }
  }, [size, map])
  if (!map) return null
  return (
    <mesh rotation={[Math.PI / 2.2, 0, 0]}>
      <ringGeometry ref={geo} args={[size * 1.3, size * 2.3, 128]} />
      <meshBasicMaterial map={map} side={THREE.DoubleSide} transparent depthWrite={false} />
    </mesh>
  )
}

const HALO: Record<string, string> = { Earth: '#5fa0ff', Venus: '#e8c890', Mars: '#c97a50' }

function Planet({ i, reg, onSelect }: { i: number; reg: Reg; onSelect: (i: number) => void }) {
  const p = PLANETS[i], map = useSafeTexture(variants(p.tex))
  const g = useRef<THREE.Group>(null!), m = useRef<THREE.Mesh>(null!), a = useRef(i * 1.9)
  useEffect(() => reg(i, g.current), [i, reg])
  useFrame((_, dt) => {
    a.current += p.speed * dt * 0.06
    g.current.position.set(Math.cos(a.current) * p.r, 0, Math.sin(a.current) * p.r)
    m.current.rotation.y += dt * 0.2
  })
  const sun = i === 0
  return (
    <group ref={g}>
      <mesh ref={m} rotation-z={p.name === 'Uranus' ? 1.7 : 0.2}
        onClick={e => { e.stopPropagation(); if (e.delta < 6) onSelect(i) }}>
        <sphereGeometry args={[p.size, 64, 48]} />
        {/* key changes when the texture arrives, forcing a fresh material built with it */}
        {sun ? <meshBasicMaterial key={map ? 'tex' : 'none'} map={map ?? undefined} toneMapped={false} color={map ? [1.15, 0.95, 0.75] : '#ffb347'} />
             : <meshStandardMaterial key={map ? 'tex' : 'none'} map={map ?? undefined} color={map ? '#ffffff' : '#8a8a99'} roughness={1} />}
      </mesh>
      {sun && <pointLight intensity={3} distance={0} decay={0} color="#fff0d8" />}
      {HALO[p.name] && <Halo size={p.size} color={HALO[p.name]} opacity={p.name === 'Earth' ? 0.45 : 0.3} />}
      {p.name === 'Saturn' && <SaturnRing size={p.size} />}
    </group>
  )
}

// The student's personal planet (scene 6)
function MyOrbit() {
  const map = useSafeTexture(variants('2k_neptune.jpg'))
  const m = useRef<THREE.Mesh>(null), moon = useRef<THREE.Mesh>(null)
  useFrame((s, dt) => {
    if (m.current) m.current.rotation.y += dt * 0.15
    if (moon.current) { const t = s.clock.elapsedTime * 0.6; moon.current.position.set(Math.cos(t) * 3.45, Math.sin(t) * 3.45, 0) }
  })
  return (
    <group position={ORBIT_POS.toArray()}>
      <pointLight position={[10, 6, 12]} intensity={30} decay={1} color="#cfd8ff" />
      <mesh ref={m}>
        <sphereGeometry args={[2.2, 64, 48]} />
        <meshStandardMaterial key={map ? 'tex' : 'none'} map={map ?? undefined} color={map ? '#b9a8ff' : '#6d5bd0'} roughness={1} />
      </mesh>
      <group rotation={[Math.PI / 2.4, 0, 0]}>
        <mesh><ringGeometry args={[3.4, 3.5, 128]} /><meshBasicMaterial color="#8fa8ff" transparent opacity={0.4} side={THREE.DoubleSide} /></mesh>
        <mesh ref={moon}><sphereGeometry args={[0.25, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
      </group>
    </group>
  )
}

function Rig({ focus, free, zoom, groups }: { focus: number; free: boolean; zoom: number; groups: React.MutableRefObject<THREE.Group[]> }) {
  const { camera } = useThree(), look = useRef(new V()), yaw = useRef(0), drag = useRef<number | null>(null), shift = useRef(0)
  useEffect(() => {
    camera.position.set(0, 60, 400)
    const d = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('nav,aside,button,a')) drag.current = e.clientX }
    const mv = (e: PointerEvent) => { if (drag.current !== null) { yaw.current += (e.clientX - drag.current) * 0.005; drag.current = e.clientX } }
    const up = () => (drag.current = null)
    addEventListener('pointerdown', d); addEventListener('pointermove', mv); addEventListener('pointerup', up)
    return () => { removeEventListener('pointerdown', d); removeEventListener('pointermove', mv); removeEventListener('pointerup', up) }
  }, [camera])
  useEffect(() => { yaw.current = 0 }, [focus, free])
  useFrame((_, dt) => {
    const G = groups.current
    // camera spot beside planet i, on its sunlit side: [camera position, look-at]
    const near = (i: number, k: number, up = 0.35): [THREE.Vector3, THREE.Vector3] => {
      const w = G[i]?.position.clone() ?? new V(), d = PLANETS[i].size * k
      const dir = w.length() > 0.1 ? w.clone().setY(0).normalize() : new V(0, 0, 1)
      const tan = new V(-dir.z, 0, dir.x)
      const pos = w.clone().add(dir.multiplyScalar(-0.45 * d)).add(tan.multiplyScalar(0.9 * d)).add(new V(0, d * up, 0))
      return [pos, w]
    }
    // Story path: hero, Explore (system), Academy (Jupiter), Campus (Saturn), Missions (Mars), Opportunities (Earth), My Orbit
    const K: [THREE.Vector3, THREE.Vector3][] = [
      [new V(0, 30, 90), new V(0, 0, 0)], [new V(0, 16, 46), new V(0, 0, 0)],
      near(5, 3.6), near(6, 5.2), near(4, 6.5), near(3, 5.5),
      [ORBIT_POS.clone().add(new V(7, 2.5, 12)), ORBIT_POS.clone()]]
    let tp: THREE.Vector3, tl: THREE.Vector3
    if (focus >= 0 && G[focus]) {
      [tp, tl] = near(focus, 3.4 + 2 / PLANETS[focus].size, 0.3)
    } else {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = free ? 1 : max > 0 ? (scrollY / max) * (K.length - 1) : 0
      const i = Math.min(Math.floor(p), K.length - 2), f = p - i, s = f * f * (3 - 2 * f)
      tp = K[i][0].clone().lerp(K[i + 1][0], s); tl = K[i][1].clone().lerp(K[i + 1][1], s)
    }
    const rel = tp.clone().sub(tl).multiplyScalar(zoom).applyAxisAngle(new V(0, 1, 0), yaw.current)
    const k = 1 - Math.exp(-dt * 2.6)
    camera.position.lerp(tl.clone().add(rel), k); look.current.lerp(tl, Math.min(1, k * 1.4)); camera.lookAt(look.current)

    // When a planet is selected, slide the picture so the planet sits beside the info panel
    // (left on desktop, up on phones) instead of behind it.
    shift.current += ((focus >= 0 ? 0.2 : 0) - shift.current) * Math.min(1, dt * 3)
    const w = innerWidth, h = innerHeight, wide = w > 700
    if (Math.abs(shift.current) > 0.002) camera.setViewOffset(w, h, wide ? shift.current * w : 0, wide ? 0 : shift.current * h, w, h)
    else if (camera.view?.enabled) camera.clearViewOffset()
  })
  return null
}

function Skybox() {
  const map = useSafeTexture(['/textures/8k_stars_milky_way.jpg', '/textures/4k_stars_milky_way.jpg', '/textures/2k_stars_milky_way.jpg'])
  const r = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => { if (r.current) r.current.rotation.y += dt * 0.002 })
  if (!map) return null
  return (
    <mesh ref={r}>
      <sphereGeometry args={[1500, 64, 32]} />
      <meshBasicMaterial map={map} side={THREE.BackSide} toneMapped={false} color={[1.8, 1.8, 2]} depthWrite={false} />
    </mesh>
  )
}

export default function Universe(props: { focus: number; free: boolean; zoom: number; onSelect: (i: number) => void }) {
  const groups = useRef<THREE.Group[]>([])
  const reg: Reg = (i, g) => { groups.current[i] = g }
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 55, near: 0.1, far: 3000 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.25} />
      <Skybox />
      <Sparkles count={300} scale={[200, 60, 200]} size={1.6} speed={0.15} opacity={0.4} color="#9fb4ff" />
      <Stars radius={900} depth={300} count={4000} factor={5} fade speed={0.4} />
      <Suspense fallback={null}>
        {PLANETS.map((_, i) => <Planet key={i} i={i} reg={reg} onSelect={props.onSelect} />)}
        <MyOrbit />
      </Suspense>
      <Rig focus={props.focus} free={props.free} zoom={props.zoom} groups={groups} />
      <EffectComposer><Bloom intensity={0.5} luminanceThreshold={1.05} mipmapBlur /></EffectComposer>
    </Canvas>
  )
}