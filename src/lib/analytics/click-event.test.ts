import { describe, expect, it } from 'vitest'
import { classifyClick } from './click-event'

const base = { pageUrl: 'https://www.firm.com/services', placement: 'hero', isButton: false, label: ' Call  us ' }

describe('classifyClick', () => {
  it('phone and email links win, with placement', () => {
    expect(classifyClick({ ...base, href: 'tel:+15551234567' })).toEqual({
      name: 'phone_click',
      params: { placement: 'hero', link_text: 'Call us' },
    })
    expect(classifyClick({ ...base, href: 'MAILTO:a@b.com', isButton: true })?.name).toBe('email_click')
  })

  it('flags other hosts as outbound, www-insensitive', () => {
    const e = classifyClick({ ...base, href: 'https://calendly.com/firm/intro?x=1', isButton: true })
    expect(e?.name).toBe('outbound_click')
    expect(e?.params).toMatchObject({ link_domain: 'calendly.com', link_url: 'https://calendly.com/firm/intro', is_cta: true })
    expect(classifyClick({ ...base, href: 'https://firm.com/about' })).toBeNull()
  })

  it('internal button links are CTA clicks; plain internal links are ignored', () => {
    expect(classifyClick({ ...base, href: '/contact', isButton: true })).toEqual({
      name: 'cta_click',
      params: { placement: 'hero', link_text: 'Call us', link_path: '/contact' },
    })
    expect(classifyClick({ ...base, href: '/contact' })).toBeNull()
  })

  it('defaults placement and ignores non-web schemes', () => {
    expect(classifyClick({ ...base, placement: null, href: 'tel:1' })?.params.placement).toBe('unknown')
    expect(classifyClick({ ...base, href: 'javascript:void(0)', isButton: true })).toBeNull()
  })
})
