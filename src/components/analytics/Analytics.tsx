'use client'

import { useSyncExternalStore } from 'react'
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google'
import { ConsentBanner } from './ConsentBanner'
import { ClickTracker } from './ClickTracker'
import { seedConsentDefaults } from '@/lib/analytics/track-event'

type Consent = 'accepted' | 'declined' | 'unset'

// Tiny external store over the consent cookie. useSyncExternalStore gives us
// the hydration-safe "server renders the pre-read state, client re-renders
// with the real cookie after mount" behavior without setState-in-effect.
let listeners: ReadonlyArray<() => void> = []

function subscribe(listener: () => void): () => void {
  listeners = [...listeners, listener]
  return () => {
    listeners = listeners.filter(l => l !== listener)
  }
}

/** Called by the banner after it writes a new consent cookie. */
function emitConsentChange(): void {
  for (const l of listeners) l()
}

function readConsentCookie(): Consent {
  const m = document.cookie.match(/(?:^|; )analytics-consent=([^;]*)/)
  if (m?.[1] === 'accepted') return 'accepted'
  if (m?.[1] === 'declined') return 'declined'
  return 'unset'
}

// Server render + hydration: the browser cookie isn't readable yet.
function getServerSnapshot(): Consent | null {
  return null
}

/**
 * Analytics — orchestrates analytics scripts + the consent banner.
 *
 * Takes the analytics IDs as props (the root layout resolves them from
 * content/measurement.json, falling back to NEXT_PUBLIC_GA4_ID /
 * NEXT_PUBLIC_GTM_ID) and reads the visitor's consent state from the `analytics-consent` cookie — read
 * CLIENT-SIDE via document.cookie, deliberately NOT via next/headers
 * cookies() in a server component:
 *
 * Server-side cookies() in the root layout is the third leg of an upstream
 * Next bug (vercel/next.js#86251, unfixed in stable 16.x as of 2026-06):
 * cacheComponents + notFound() for an unlisted dynamic param + a
 * Suspense-wrapped cookies() read in the root layout escalates every
 * unknown-URL 404 into a 500. Keeping the layout free of request APIs also
 * makes every page fully prerenderable — no per-request island at all.
 *
 * SSR/flash behavior: until the client-side cookie read runs (state null),
 * the banner is rendered HIDDEN (inline display:none). This keeps its markup
 * in the plain SSR HTML — visible to tools that read the page without running
 * JS — while consented visitors never see a flash. After the read: 'unset' ALWAYS reveals it (every undecided visitor
 * sees the banner even with no analytics configured — it's the right-to-consent
 * prompt and the reopen target for the footer "Cookie preferences" button),
 * 'accepted' swaps in GA/GTM (or nothing when no ID is set), 'declined' renders
 * nothing.
 *
 * When both GA4 and GTM IDs are set, GTM wins (it can load GA4 itself, so
 * loading both is double-counting).
 */
export function Analytics({ ga4Id, gtmId }: { ga4Id: string; gtmId: string }) {

  // null = before the client-side cookie read (SSR + first paint).
  const consent = useSyncExternalStore<Consent | null>(
    subscribe,
    readConsentCookie,
    getServerSnapshot
  )

  if (consent === 'accepted') {
    if (!gtmId && !ga4Id) return null
    // Must queue before the tag script below loads (see seedConsentDefaults).
    // Idempotent, so running during render is safe.
    seedConsentDefaults()
    return (
      <>
        {gtmId ? <GoogleTagManager gtmId={gtmId} /> : <GoogleAnalytics gaId={ga4Id} />}
        <ClickTracker />
      </>
    )
  }
  if (consent === 'declined') return null

  // Pre-read (null) → hidden but present in SSR markup. 'unset' → always
  // visible: shown to every undecided visitor regardless of analytics config.
  // Accept still only loads GA/GTM when an ID is set (the accepted branch
  // above returns null otherwise).
  const reveal = consent === 'unset'
  return <ConsentBanner hidden={!reveal} onDecision={emitConsentChange} />
}
