import { NextResponse } from 'next/server'

type Item = {
  data?: { title: string; description?: string; date_created?: string; nasa_id: string }[]
  links?: { href: string }[]
}
const TOPICS = ['nebula', 'galaxy', 'saturn', 'jupiter', 'mars surface', 'aurora from space',
  'supernova remnant', 'hubble deep field', 'earth from space', 'comet', 'solar flare', 'james webb']

async function fromApod(key: string) {
  const r = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${key}&thumbs=true`, {
    next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000),
  })
  if (!r.ok) throw new Error(`APOD ${r.status}`)
  const d = await r.json()
  return {
    title: d.title, date: d.date, explanation: d.explanation, copyright: d.copyright?.trim() ?? null,
    type: d.media_type, url: d.url, thumb: d.thumbnail_url ?? null,
    source: `https://apod.nasa.gov/apod/ap${String(d.date).slice(2).replaceAll('-', '')}.html`,
    from: 'NASA APOD',
  }
}

async function fromLibrary() {
  const day = Math.floor(Date.now() / 86400000)
  const q = TOPICS[day % TOPICS.length]
  const r = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=50`, {
    next: { revalidate: 21600 }, signal: AbortSignal.timeout(6000),
  })
  if (!r.ok) throw new Error(`Library ${r.status}`)
  const j = await r.json()
  const items: Item[] = (j.collection?.items ?? []).filter((x: Item) => x.links?.[0]?.href && x.data?.[0]?.description)
  if (!items.length) throw new Error('Library empty')
  const it = items[day % items.length], d = it.data![0]
  return {
    title: d.title, date: (d.date_created ?? '').slice(0, 10), explanation: d.description!,
    copyright: null, type: 'image', url: it.links![0].href.replace('~thumb', '~medium'), thumb: null,
    source: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
    from: 'NASA Image and Video Library',
  }
}

export async function GET() {
  const key = process.env.NASA_API_KEY || 'DEMO_KEY'
  try { return NextResponse.json(await fromApod(key)) } catch {}
  try { return NextResponse.json(await fromLibrary()) } catch (e) {
    return NextResponse.json({ error: `NASA services unavailable (${e instanceof Error ? e.message : 'network error'})` }, { status: 502 })
  }
}