'use client'
// Static space backdrop (no video). Same props as before so existing pages keep working.
const BACKDROP = '/textures/8k_stars_milky_way.jpg'

export default function VideoBackdrop({ active: _active, dim = 0.45 }: { active?: string; dim?: number }) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BACKDROP})`, opacity: dim }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,.75))' }}
      />
    </div>
  )
}