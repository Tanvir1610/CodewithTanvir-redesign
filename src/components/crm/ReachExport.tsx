'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { Panel } from './ui'

/** Website-check sign-ups who ticked the email box, as a CSV for Hostinger Reach (docs/WEBSITE_CHECK_SIGNUPS.md). */
export function ReachExport() {
  const [since, setSince] = useState('')
  return (
    <Panel title="Email list for Hostinger Reach"><div className="crm-pad">
      <p className="crm-text">Website check sign-ups who agreed to emails. Pick a date to get only people who joined since your last import.</p>
      <div className="crm-actions" style={{ alignItems: 'flex-end' }}>
        <label><span className="field-label">Joined since (optional)</span><input type="date" value={since} onChange={e => setSince(e.target.value)} className="field crm-field" /></label>
        <a href={`/api/admin/website-checks/export${since ? `?since=${since}` : ''}`} className="btn-solid btn-sm" download><Download size={14} aria-hidden /> Download CSV</a>
      </div>
    </div></Panel>
  )
}
