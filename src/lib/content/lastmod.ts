/**
 * content/lastmod.json: `{ "version": 1, "files": { "content/pages/about.md": "2026-11-30T15:04:05.000Z" } }`.
 * Written by the onboarding app when a content file's text changes (publish) or
 * from git history (backfill). PURE module.
 *
 * The point is honesty: a file with no entry gets NO date, never the build
 * time — stamping every page as modified on every build tells crawlers the
 * whole site changes daily.
 */
export type LastmodMap = ReadonlyMap<string, Date>

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/

export function parseLastmod(text: string): LastmodMap {
  const out = new Map<string, Date>()
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return out
  }
  if (!data || typeof data !== 'object') return out
  const { version, files } = data as { version?: unknown; files?: unknown }
  if (version !== 1 || !files || typeof files !== 'object' || Array.isArray(files)) return out
  for (const [p, v] of Object.entries(files as Record<string, unknown>)) {
    if (typeof v !== 'string' || !ISO.test(v)) continue
    const d = new Date(v)
    if (!Number.isNaN(d.getTime())) out.set(p, d)
  }
  return out
}

export function pageContentPath(slug: string): string {
  return `content/pages/${slug}.md`
}

export function postContentPath(slug: string): string {
  return `content/posts/${slug}.md`
}

/** Later of the recorded edit date and the post's own frontmatter date. */
export function postLastModified(
  map: LastmodMap,
  slug: string,
  frontmatterDate: string | undefined
): Date | undefined {
  const recorded = map.get(postContentPath(slug))
  const fm = frontmatterDate ? new Date(frontmatterDate + 'T00:00:00Z') : undefined
  const published = fm && !Number.isNaN(fm.getTime()) ? fm : undefined
  if (recorded && published) return recorded > published ? recorded : published
  return recorded ?? published
}

export function latestDate(dates: Array<Date | undefined>): Date | undefined {
  let best: Date | undefined
  for (const d of dates) if (d && (!best || d > best)) best = d
  return best
}
