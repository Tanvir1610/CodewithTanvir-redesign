import Link from 'next/link'
import { Fragment } from 'react'

/** Renders text with [anchor](/path) links. Internal paths use <Link>; nothing else is parsed. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
        if (!m) return <Fragment key={i}>{part}</Fragment>
        const [, label, href] = m
        return href.startsWith('/')
          ? <Link key={i} href={href} className="hero-link">{label}</Link>
          : <a key={i} href={href} className="hero-link" target="_blank" rel="noopener noreferrer">{label}</a>
      })}
    </>
  )
}

/** The same text with link syntax removed, for structured data and descriptions. */
export const plainText = (text: string) => text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
