/**
 * Choices carried by a link into a form, e.g. /contact#package=starter-website.
 *
 * They sit after a #, not a ?, because search engines treat every ?package=... address as a page
 * of its own: Google was indexing /contact?package=starter-website and leaving /contact out.
 * Old ? addresses keep working, the proxy sends them to the # form.
 *
 * Dependency-free: imported by the proxy, the forms and the tests.
 */
const PREFILL_PARAMS: Record<string, readonly string[]> = {
  '/contact': ['service', 'package'],
  '/website-check': ['from'],
}

/** The value of a choice in the page address: #name=value, or ?name=value on an old link. */
export function prefillChoice(name: string, { hash, search }: { hash: string; search: string }): string | null {
  return new URLSearchParams(hash.replace(/^#/, '')).get(name) ?? new URLSearchParams(search).get(name)
}

/**
 * Next.js leaves the scroll position alone when the part after # is not an element on the page,
 * so a page opened from a # choice would start halfway down. Forms call this when they find one.
 */
export function openAtTop() {
  window.scrollTo({ top: 0, behavior: 'instant' })
}

/**
 * Where an old ? link should go: the same page with its choices after the #. Other parameters,
 * such as utm tags, stay where they are. Null when the address carries no choice.
 */
export function prefillRedirect(pathname: string, search: string): string | null {
  const page = pathname.replace(/\/$/, '')
  const params = new URLSearchParams(search)
  const chosen = new URLSearchParams()
  for (const name of PREFILL_PARAMS[page] ?? []) {
    const value = params.get(name)
    if (value === null) continue
    chosen.set(name, value)
    params.delete(name)
  }
  if (!chosen.size) return null
  return `${page}${params.size ? `?${params}` : ''}#${chosen}`
}
