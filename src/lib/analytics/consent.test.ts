import { afterEach, describe, expect, it, vi } from 'vitest'

describe('seedConsentDefaults', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('queues one consent default (as an arguments object) before the tag loads', async () => {
    const w: { dataLayer?: unknown[] } = {}
    vi.stubGlobal('window', w)
    const { seedConsentDefaults } = await import('./track-event')
    seedConsentDefaults()
    seedConsentDefaults()
    expect(w.dataLayer).toHaveLength(1)
    const entry = w.dataLayer![0] as IArguments
    expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]')
    expect(Array.from(entry)).toEqual([
      'consent',
      'default',
      { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ])
  })
})
