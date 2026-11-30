import type { AnalyticsParams } from './track-event'

/**
 * Classify a clicked link into one GA4 event. PURE (takes plain values, not DOM
 * nodes) so it is unit-testable. One event per click, most specific first:
 * phone → email → outbound → CTA. `placement` is the nearest data-block /
 * data-component hook (the same style-coverage hooks Theme Studio targets), so
 * every key event says WHERE on the page it happened.
 */
export type ClickInput = {
  href: string
  /** location.href of the current page. */
  pageUrl: string
  placement: string | null
  /** The link is rendered as a Button (data-c5="button"). */
  isButton: boolean
  label: string
}

export type ClickEvent = { name: string; params: AnalyticsParams }

export function classifyClick(input: ClickInput): ClickEvent | null {
  const placement = input.placement ?? 'unknown'
  const label = input.label.replace(/\s+/g, ' ').trim().slice(0, 100)
  const href = input.href.trim()
  const lower = href.toLowerCase()

  if (lower.startsWith('tel:')) return { name: 'phone_click', params: { placement, link_text: label } }
  if (lower.startsWith('mailto:')) return { name: 'email_click', params: { placement, link_text: label } }

  let url: URL
  let page: URL
  try {
    page = new URL(input.pageUrl)
    url = new URL(href, page)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null

  if (stripWww(url.hostname) !== stripWww(page.hostname)) {
    return {
      name: 'outbound_click',
      params: {
        placement,
        link_domain: url.hostname,
        link_url: `${url.origin}${url.pathname}`.slice(0, 100),
        link_text: label,
        is_cta: input.isButton,
      },
    }
  }

  if (input.isButton) {
    return { name: 'cta_click', params: { placement, link_text: label, link_path: url.pathname } }
  }
  return null
}

function stripWww(host: string): string {
  return host.toLowerCase().replace(/^www\./, '')
}
