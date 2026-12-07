import { ImageResponse } from 'next/og'
import { SITE } from '@/lib/site'

export const alt = `${SITE.name} — Web, App & AI Development Studio`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: 72, background: '#08080a', color: '#f2f2f4',
        backgroundImage: 'radial-gradient(circle at 15% 20%, rgba(91,132,255,0.35), transparent 45%), radial-gradient(circle at 90% 80%, rgba(162,107,255,0.30), transparent 45%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #5b84ff, #a26bff 60%, #22d3ee)', color: '#08080a', fontSize: 30, fontWeight: 800 }}>{'</>'}</div>
          <div style={{ fontSize: 30, letterSpacing: 4, textTransform: 'uppercase', display: 'flex' }}>{SITE.name}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, display: 'flex' }}>We build future-ready</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, display: 'flex', color: '#8fa9ff' }}>digital products.</div>
        </div>
        <div style={{ display: 'flex', gap: 28, fontSize: 26, color: '#b4b4bd' }}>
          <span>Web Apps</span><span>·</span><span>Mobile Apps</span><span>·</span><span>UI/UX</span><span>·</span><span>AI Integration</span>
        </div>
      </div>
    ),
    size,
  )
}
