'use client'

import { useEffect } from 'react'
import { classifyClick } from '@/lib/analytics/click-event'
import { trackEvent } from '@/lib/analytics/track-event'

/**
 * One delegated click listener for the whole site: phone, email, outbound and
 * CTA clicks become GA4 events with a `placement` param. Mounted only after
 * consent (inside <Analytics>), and trackEvent is a no-op until a tag loads.
 * Capture phase so a handler that stops propagation can't hide the click.
 */
export function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      const link = target.closest('a[href]')
      if (!(link instanceof HTMLAnchorElement)) return
      const hook = link.closest('[data-block],[data-component]')
      const event = classifyClick({
        href: link.getAttribute('href') ?? '',
        pageUrl: window.location.href,
        placement: hook?.getAttribute('data-block') ?? hook?.getAttribute('data-component') ?? null,
        isButton: link.getAttribute('data-c5') === 'button',
        label: link.textContent ?? '',
      })
      if (event) trackEvent(event.name, event.params)
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])
  return null
}
