'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Award, FileText, Lock } from 'lucide-react'
import { SITE } from '@/lib/site'
import { Empty, Failed, Loading, PageHead, Panel, Progress } from './ui'

const SLUG = 'sales-bizdev-junior'
const SAVED = `course_progress_${SLUG}`
const RESOURCES = ['Sales Scripts & Email Templates', 'Client Acquisition Framework', 'Business Development Playbook']

type Lesson = { id: string; si?: string; title: string; desc: string; duration: string }
type State = { kind: 'loading' } | { kind: 'failed' } | { kind: 'locked' } | { kind: 'open'; title: string; lessons: Lesson[]; enrolled: boolean }

function savedLessons(): number[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(SAVED) || '[]')
    return Array.isArray(list) ? list.filter((n): n is number => Number.isInteger(n)) : []
  } catch { return [] }
}

async function getCourse(): Promise<State> {
  try {
    // Lesson video ids only come back for people who are enrolled, and for the admin.
    const res = await fetch(`/api/course/content?slug=${SLUG}`, { cache: 'no-store' })
    if (res.status === 403) return { kind: 'locked' }
    // Any other problem is not "you have not paid", so it must not look like it.
    if (!res.ok) return { kind: 'failed' }
    return { kind: 'open', ...await res.json() as { title: string; lessons: Lesson[]; enrolled: boolean } }
  } catch { return { kind: 'failed' } }
}

export function Course() {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [done, setDone] = useState<number[]>([])
  const [playing, setPlaying] = useState<number | null>(null)

  const load = useCallback(() => getCourse().then(next => {
    setDone(savedLessons())
    setState(next)
  }), [])
  useEffect(() => { void load() }, [load])

  if (state.kind === 'loading') return <div className="crm"><PageHead title="My course" /><Loading /></div>
  if (state.kind === 'failed') return <div className="crm"><PageHead title="My course" /><Failed error="We couldn't check your course just now." retry={() => { setState({ kind: 'loading' }); void load() }} /></div>
  if (state.kind === 'locked') return (
    <div className="crm"><PageHead title="My course" />
      <Panel><Empty icon={Lock} title="You're not enrolled yet"><span>Enrol in the Sales &amp; Business Development Junior course to open its lessons.</span><Link href="/academy/sales-bizdev" className="btn-solid btn-sm">See the course</Link></Empty></Panel></div>
  )

  const { lessons } = state
  const finished = lessons.filter((_, i) => done.includes(i)).length
  const percent = lessons.length ? (finished / lessons.length) * 100 : 0
  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter(x => x !== i) : [...done, i]
    setDone(next)
    try { localStorage.setItem(SAVED, JSON.stringify(next)) } catch {}
  }

  return (
    <div className="crm">
      <PageHead title={state.title} sub={state.enrolled ? `${finished} of ${lessons.length} lessons done` : 'You are seeing this as the admin. Students see it once they enrol.'} />
      <Progress value={percent} name="the course" />
      {lessons.map((v, i) => (
        <Panel key={v.id}>
          <div className="crm-row" style={{ flexWrap: 'wrap' }}>
            <div className="crm-row-main" style={{ flexBasis: 240 }}><div className="crm-muted">Lesson {i + 1}, {v.duration}</div><h2>{v.title}</h2><p className="crm-text" style={{ marginTop: 4 }}>{v.desc}</p></div>
            <div className="crm-actions">
              <label className="crm-muted" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" className="crm-check" checked={done.includes(i)} onChange={() => toggle(i)} /> Done</label>
              <button type="button" className="btn-ghost btn-sm" aria-expanded={playing === i} onClick={() => setPlaying(playing === i ? null : i)}>{playing === i ? 'Close' : 'Watch'}</button>
            </div>
          </div>
          {playing === i && (
            <iframe src={`https://www.youtube.com/embed/${v.id}?autoplay=1${v.si ? `&si=${v.si}` : ''}`} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', border: 0, background: '#000' }} />
          )}
        </Panel>
      ))}
      {percent === 100 && state.enrolled && (
        <Panel><Empty icon={Award} title="You've finished the course"><span>Write to us for your certificate and the next steps for the Junior role.</span>
          <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('Course completed: certificate request')}`} className="btn-solid btn-sm">Request certificate</a></Empty></Panel>
      )}
      <Panel title="Resources">{RESOURCES.map(r => <div key={r} className="crm-row"><FileText size={16} aria-hidden /><div className="crm-row-main crm-row-title">{r}</div><span className="crm-muted">Coming soon</span></div>)}</Panel>
      <p className="crm-muted">Your ticks are saved in this browser.</p>
    </div>
  )
}
