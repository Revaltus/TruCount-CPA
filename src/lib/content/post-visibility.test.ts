import { describe, expect, it } from 'vitest'
import { isPostLive, todayInSiteTz } from './post-visibility'

describe('todayInSiteTz', () => {
  it('uses the New York calendar day (EST)', () => {
    expect(todayInSiteTz(new Date('2026-12-03T03:00:00Z'))).toBe('2026-12-02')
  })
  it('handles daylight saving time (EDT)', () => {
    expect(todayInSiteTz(new Date('2026-07-01T05:00:00Z'))).toBe('2026-07-01')
  })
})

describe('isPostLive', () => {
  it('is live on its date', () => expect(isPostLive('2026-12-02', '2026-12-02')).toBe(true))
  it('is hidden before its date', () => expect(isPostLive('2026-12-03', '2026-12-02')).toBe(false))
  it('treats empty or missing dates as live', () => {
    expect(isPostLive('', '2026-12-02')).toBe(true)
    expect(isPostLive(undefined, '2026-12-02')).toBe(true)
  })
  it('treats an invalid date as live', () => expect(isPostLive('soon', '2026-12-02')).toBe(true))
  it('treats an impossible calendar day as live', () => {
    expect(isPostLive('2026-13-45', '2026-12-02')).toBe(true)
    expect(isPostLive('2026-02-30', '2026-12-02')).toBe(true)
  })
})

describe('isPostLive with a malformed today', () => {
  it('fails open', () => {
    expect(isPostLive('2099-01-01', 'garbage')).toBe(true)
  })
})

