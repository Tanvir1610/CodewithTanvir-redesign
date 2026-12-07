import { ImageResponse } from 'next/og'

export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #5b84ff 0%, #a26bff 60%, #22d3ee 100%)', borderRadius: 96 }}>
        <div style={{ fontSize: 230, fontWeight: 800, color: '#08080a', letterSpacing: -12, display: 'flex' }}>{'</>'}</div>
      </div>
    ),
    size,
  )
}
