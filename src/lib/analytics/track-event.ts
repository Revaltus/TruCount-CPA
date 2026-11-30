/**
 * Fire-and-forget analytics events from the client. Safe to call even when no
 * tag manager is loaded (e.g. consent declined, env vars unset, server render)
 * — every code path is guarded.
 *
 * Supports both wiring paths the template ships:
 *   - GA4 directly (NEXT_PUBLIC_GA4_ID set)   → `window.gtag('event', …)`
 *   - GTM (NEXT_PUBLIC_GTM_ID set)             → `window.dataLayer.push({ event: 'generate_lead', … })`
 *
 * Both can coexist; if both are loaded we push to both (the consent banner
 * gates loading, so once either is on, it's because the visitor accepted).
 */

type GlobalsWithAnalytics = {
  gtag?: (...args: unknown[]) => void
  dataLayer?: unknown[]
}

function getGlobals(): GlobalsWithAnalytics | null {
  if (typeof window === 'undefined') return null
  return window as unknown as GlobalsWithAnalytics
}

export type AnalyticsParams = Record<string, string | number | boolean>

/** Send one GA4 event (gtag) and mirror it to the GTM dataLayer. */
export function trackEvent(name: string, params: AnalyticsParams): void {
  const w = getGlobals()
  if (!w) return
  if (typeof w.gtag === 'function') {
    w.gtag('event', name, params)
  }
  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: name, ...params })
  }
}

/**
 * Track a successful lead capture. `method` distinguishes a real form-submit
 * from the mailto: fallback path so the firm can see which channel actually
 * produced the lead. A newsletter-variant form also fires `newsletter_signup`
 * so it can be marked as its own key event.
 */
export function trackLead(params: {
  method: 'form_submit' | 'mailto_fallback'
  variant: string
}): void {
  trackEvent('generate_lead', { method: params.method, form_variant: params.variant })
  if (params.variant === 'newsletter') {
    trackEvent('newsletter_signup', { method: params.method })
  }
}

let consentSeeded = false

/**
 * Consent Mode v2 (basic). Queue the consent state on the dataLayer BEFORE the
 * GA/GTM script loads (it only loads after the visitor accepts), so the tag
 * starts with analytics granted and every ads signal explicitly denied — the
 * site runs no ads. gtag.js only honours `arguments` objects on the dataLayer,
 * hence the classic function form. Idempotent.
 */
export function seedConsentDefaults(): void {
  if (consentSeeded || typeof window === 'undefined') return
  consentSeeded = true
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer ?? []
  const layer = w.dataLayer
  // Must push the real Arguments object (an array is ignored by gtag.js).
  function gtag(...args: unknown[]): void {
    void args
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments)
  }
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
}
