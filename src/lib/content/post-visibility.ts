/** Timezone that decides when a dated post goes live (same constant as the onboarding app). */
export const SITE_TZ = 'America/New_York' as const

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

/** True when `YYYY-MM-DD` is an actual calendar day (rejects 2026-13-45, 2026-02-30). */
function isRealCalendarDay(date: string): boolean {
  const [y, m, d] = date.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d))
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d
}

/** Today's calendar day in SITE_TZ as `YYYY-MM-DD`. */
export function todayInSiteTz(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SITE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

/**
 * A post is live when its `date` is on or before today (SITE_TZ). A missing,
 * empty, non-`YYYY-MM-DD` or impossible date counts as live — bad data never hides a post.
 */
export function isPostLive(date: string | undefined, today: string = todayInSiteTz()): boolean {
  if (!date || !DAY_RE.test(date) || !isRealCalendarDay(date)) return true
  // Fail open: a malformed `today` must never hide posts.
  if (!DAY_RE.test(today)) return true
  return date <= today
}
