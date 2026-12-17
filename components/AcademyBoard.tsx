'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Path = { id: number; title: string; summary: string | null; level: string | null }
type Lesson = {
  id: number; path_id: number; position: number; title: string; body: string
  resource_label: string | null; resource_url: string | null
  quiz_question: string | null; quiz_options: string[] | null; quiz_answer: number | null
}

export default function AcademyBoard() {
  const [uid, setUid] = useState<string | null>(null)
  const [paths, setPaths] = useState<Path[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [done, setDone] = useState<Set<number>>(new Set())
  const [pathId, setPathId] = useState<number | null>(null)
  const [lessonId, setLessonId] = useState<number | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const sb = createClient()
    const { data: s } = await sb.auth.getSession()
    const id = s.session?.user.id ?? null
    setUid(id)
    const [p, l] = await Promise.all([
      sb.from('academy_paths').select('*').order('position'),
      sb.from('academy_lessons').select('*').order('position'),
    ])
    if (p.error || l.error) setMsg((p.error ?? l.error)!.message)
    setPaths((p.data ?? []) as Path[]); setLessons((l.data ?? []) as Lesson[])
    if (id) {
      const { data: pr } = await sb.from('lesson_progress').select('lesson_id')
      setDone(new Set((pr ?? []).map(r => r.lesson_id as number)))
    }
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const lesson = lessons.find(l => l.id === lessonId) ?? null
  // shuffle options once per lesson, remembering which one is correct
  const options = useMemo(() => {
    if (!lesson?.quiz_options) return []
    const arr = lesson.quiz_options.map((text, i) => ({ text, ok: i === lesson.quiz_answer }))
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]] }
    return arr
  }, [lesson])

  async function complete(l: Lesson) {
    if (!uid) { location.href = '/login'; return }
    const { error } = await createClient().from('lesson_progress').upsert({ user_id: uid, lesson_id: l.id })
    if (error) return setMsg(error.message)
    setDone(d => new Set(d).add(l.id)); setMsg('')
  }

  if (loading) return <p className="mt-6 text-slate-400">Loading Academy…</p>
  const open = (id: number | null) => { setLessonId(id); setPicked(null); setMsg('') }

  // LESSON VIEW
  if (lesson) {
    const siblings = lessons.filter(x => x.path_id === lesson.path_id)
    const idx = siblings.findIndex(x => x.id === lesson.id)
    const next = siblings[idx + 1]
    const correct = picked !== null && options.find(o => o.text === picked)?.ok
    return (
      <div className="mt-6 max-w-3xl">
        <button onClick={() => open(null)} className="text-sm text-indigo-300 underline">← Back to path</button>
        <p className="mt-4 text-xs uppercase tracking-widest text-slate-500">Lesson {idx + 1} of {siblings.length}</p>
        <h2 className="mt-1 font-serif text-4xl">{lesson.title}</h2>
        <p className="mt-4 whitespace-pre-wrap text-slate-200">{lesson.body}</p>
        {lesson.resource_url && (
          <a href={lesson.resource_url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full border border-white/25 px-4 py-1.5 text-sm hover:bg-white/10">
            {lesson.resource_label ?? 'Read more'} ↗
          </a>
        )}
        {lesson.quiz_question && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-widest text-indigo-300">Check yourself</p>
            <p className="mt-2">{lesson.quiz_question}</p>
            <div className="mt-3 grid gap-2">
              {options.map(o => (
                <button key={o.text} onClick={() => setPicked(o.text)} disabled={done.has(lesson.id)}
                  className={`rounded-lg border px-4 py-2 text-left text-sm ${picked === o.text ? (o.ok ? 'border-emerald-400 bg-emerald-400/10' : 'border-red-400 bg-red-400/10') : 'border-white/15 hover:bg-white/10'}`}>
                  {o.text}
                </button>
              ))}
            </div>
            {picked !== null && !correct && <p className="mt-3 text-sm text-red-300">Not quite. Re-read the lesson and try another answer.</p>}
            {correct && !done.has(lesson.id) && <p className="mt-3 text-sm text-emerald-300">Correct!</p>}
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {done.has(lesson.id)
            ? <span className="text-emerald-300">✓ Completed</span>
            : <button onClick={() => complete(lesson)} disabled={!!lesson.quiz_question && !correct} className="rounded-full bg-white px-6 py-2 text-black disabled:opacity-40">Mark as complete</button>}
          {!uid && <span className="text-xs text-slate-400"><a href="/login" className="text-indigo-300 underline">Log in</a> to save your progress.</span>}
          {next && (done.has(lesson.id) || !lesson.quiz_question) && <button onClick={() => open(next.id)} className="rounded-full border border-white/25 px-6 py-2 hover:bg-white/10">Next lesson →</button>}
        </div>
        {msg && <p className="mt-3 text-sm text-red-300">{msg}</p>}
      </div>
    )
  }

  // PATH VIEW
  const path = paths.find(p => p.id === pathId) ?? null
  if (path) {
    const ls = lessons.filter(l => l.path_id === path.id)
    const n = ls.filter(l => done.has(l.id)).length
    return (
      <div className="mt-6 max-w-3xl">
        <button onClick={() => setPathId(null)} className="text-sm text-indigo-300 underline">← All paths</button>
        <h2 className="mt-3 font-serif text-4xl">{path.title}</h2>
        <p className="mt-2 text-slate-300">{path.summary}</p>
        <p className="mt-3 text-sm text-slate-400">{n} of {ls.length} lessons completed{n === ls.length && ls.length > 0 ? ' · Path complete 🎉' : ''}</p>
        <div className="mt-2 h-1.5 rounded bg-white/10"><div className="h-full rounded bg-indigo-300" style={{ width: `${ls.length ? (n / ls.length) * 100 : 0}%` }} /></div>
        <ol className="mt-6 space-y-3">
          {ls.map((l, i) => (
            <li key={l.id}>
              <button onClick={() => open(l.id)} className="flex w-full items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left hover:bg-white/10">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${done.has(l.id) ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white/10'}`}>{done.has(l.id) ? '✓' : i + 1}</span>
                {l.title}
              </button>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  // ALL PATHS
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {msg && <p className="text-sm text-red-300 md:col-span-2">{msg}</p>}
      {paths.length === 0 && <p className="text-slate-400">No learning paths yet.</p>}
      {paths.map(p => {
        const ls = lessons.filter(l => l.path_id === p.id)
        const n = ls.filter(l => done.has(l.id)).length
        return (
          <button key={p.id} onClick={() => setPathId(p.id)} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-left hover:bg-white/10">
            <span className="rounded-full border border-indigo-300/40 px-2 py-0.5 text-xs text-indigo-300">{p.level}</span>
            <h3 className="mt-2 font-serif text-2xl">{p.title}</h3>
            <p className="mt-2 text-sm text-slate-300">{p.summary}</p>
            <p className="mt-3 text-xs text-slate-400">{ls.length} lessons{uid ? ` · ${n} completed` : ''}</p>
            <div className="mt-2 h-1.5 rounded bg-white/10"><div className="h-full rounded bg-indigo-300" style={{ width: `${ls.length ? (n / ls.length) * 100 : 0}%` }} /></div>
          </button>
        )
      })}
    </div>
  )
}