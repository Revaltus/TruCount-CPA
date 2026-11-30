import { describe, expect, it } from 'vitest'
import { latestDate, parseLastmod, postLastModified } from './lastmod'

describe('parseLastmod', () => {
  it('reads valid ISO entries and skips junk', () => {
    const m = parseLastmod(
      JSON.stringify({
        version: 1,
        files: { 'content/pages/about.md': '2026-11-30T15:04:05.000Z', 'content/pages/x.md': 'yesterday' },
      })
    )
    expect(m.get('content/pages/about.md')?.toISOString()).toBe('2026-11-30T15:04:05.000Z')
    expect(m.has('content/pages/x.md')).toBe(false)
  })

  it('is empty for bad json or a wrong version', () => {
    expect(parseLastmod('nope').size).toBe(0)
    expect(parseLastmod(JSON.stringify({ version: 2, files: {} })).size).toBe(0)
  })
})

describe('postLastModified', () => {
  const map = parseLastmod(
    JSON.stringify({ version: 1, files: { 'content/posts/a.md': '2026-11-01T00:00:00.000Z' } })
  )
  it('takes the later of the edit and the post date', () => {
    expect(postLastModified(map, 'a', '2026-10-01')?.toISOString()).toBe('2026-11-01T00:00:00.000Z')
    expect(postLastModified(map, 'a', '2026-12-01')?.toISOString()).toBe('2026-12-01T00:00:00.000Z')
  })
  it('falls back to the post date, then to nothing', () => {
    expect(postLastModified(map, 'b', '2026-10-01')?.toISOString()).toBe('2026-10-01T00:00:00.000Z')
    expect(postLastModified(map, 'b', undefined)).toBeUndefined()
    expect(postLastModified(map, 'b', 'garbage')).toBeUndefined()
  })
})

describe('latestDate', () => {
  it('ignores undefined', () => {
    expect(latestDate([undefined, new Date('2026-01-02'), new Date('2026-01-01')])?.toISOString()).toBe(
      '2026-01-02T00:00:00.000Z'
    )
    expect(latestDate([undefined])).toBeUndefined()
  })
})
