'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// crop the centre of the photo to a square and shrink it to 256x256
function toSquareBlob(file: File, size = 256): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const s = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = c.height = size
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size)
      URL.revokeObjectURL(url)
      c.toBlob(b => (b ? resolve(b) : reject(new Error('Could not process the image'))), 'image/jpeg', 0.88)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file is not a supported image')) }
    img.src = url
  })
}

export default function AvatarUpload({ id, url, name }: { id: string; url: string | null; name: string }) {
  const router = useRouter()
  const [src, setSrc] = useState(url)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return setMsg('Please choose an image file.')
    if (file.size > 15 * 1024 * 1024) return setMsg('That image is too large (max 15 MB).')
    setBusy(true); setMsg('')
    try {
      const blob = await toSquareBlob(file)
      const sb = createClient()
      const path = `${id}/avatar.jpg`
      const up = await sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const publicUrl = `${sb.storage.from('avatars').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`
      const db = await sb.from('profiles').upsert({ id, avatar_url: publicUrl })
      if (db.error) throw db.error
      setSrc(publicUrl)
      window.dispatchEvent(new Event('profile-updated'))
      router.refresh()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Upload failed')
    }
    setBusy(false)
  }

  async function remove() {
    setBusy(true); setMsg('')
    const sb = createClient()
    await sb.storage.from('avatars').remove([`${id}/avatar.jpg`])
    const db = await sb.from('profiles').upsert({ id, avatar_url: null })
    setBusy(false)
    if (db.error) return setMsg(db.error.message)
    setSrc(null)
    window.dispatchEvent(new Event('profile-updated'))
    router.refresh()
  }

  return (
    <div className="mt-6 flex items-center gap-5">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Your profile photo" className="h-24 w-24 rounded-full border border-white/20 object-cover" />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-indigo-400/20 font-serif text-4xl">
          {name.trim().charAt(0).toUpperCase() || '?'}
        </div>
      )}
      <div className="space-y-2 text-sm">
        <label className="inline-block cursor-pointer rounded-full border border-white/25 px-4 py-1.5 hover:bg-white/10">
          {busy ? 'Uploading…' : src ? 'Change photo' : 'Add a photo'}
          <input type="file" accept="image/*" onChange={onPick} disabled={busy} className="hidden" />
        </label>
        {src && <button onClick={remove} disabled={busy} className="ml-3 text-xs text-slate-400 underline">Remove</button>}
        <p className="text-xs text-slate-500">Cropped to a square. Profile photos are visible to anyone with the link.</p>
        {msg && <p className="text-red-300">{msg}</p>}
      </div>
    </div>
  )
}