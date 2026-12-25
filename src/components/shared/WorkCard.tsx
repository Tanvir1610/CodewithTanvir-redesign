import Image from 'next/image'
import type { WorkScreenshot } from '@/lib/work'

/**
 * One item in a list of work. With a picture it fills the row, picture beside text on wide
 * screens and above it on phones. Without one it is a plain card.
 */
export function WorkCard({ shot, className = '', children }: { shot?: WorkScreenshot; className?: string; children: React.ReactNode }) {
  if (!shot) {
    return <li className={`card card-hover ${className}`} style={{ padding: 28, display: 'flex', flexDirection: 'column' }}>{children}</li>
  }
  return (
    <li className={`card card-hover work-feature ${className}`}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 899px) 100vw, 640px" className="work-feature-img" />
      <div className="work-feature-text">{children}</div>
    </li>
  )
}
