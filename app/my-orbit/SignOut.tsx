'use client'
import { createClient } from '@/lib/supabase/client'

export default function SignOut() {
  return (
    <button className="rounded-full border border-white/25 px-5 py-2 text-sm hover:bg-white/10"
      onClick={async () => { await createClient().auth.signOut(); location.href = '/home' }}>
      Sign out
    </button>
  )
}