import { describe, expect, it } from 'vitest'
import { buildShortLinkRedirects, parseMeasurementConfig } from './measurement'

const valid = {
  version: 1,
  ga4Id: 'G-ABC123XYZ',
  gtmId: 'GTM-AB12CD',
  googleVerification: 'abcDEF_123-xyz',
  bingVerification: '0123456789ABCDEF0123456789ABCDEF',
  indexNowKey: '0123456789abcdef0123456789abcdef',
  shortLinks: [{ code: 'li-2026-12-a', to: '/services/tax', source: 'linkedin' }],
}

describe('parseMeasurementConfig', () => {
  it('parses a valid file and defaults campaign to the code', () => {
    const c = parseMeasurementConfig(JSON.stringify(valid))
    expect(c.ga4Id).toBe('G-ABC123XYZ')
    expect(c.bingVerification).toBe(valid.bingVerification)
    expect(c.shortLinks).toEqual([
      { code: 'li-2026-12-a', to: '/services/tax', source: 'linkedin', campaign: 'li-2026-12-a' },
    ])
  })

  it('treats a missing optional field as absent', () => {
    expect(parseMeasurementConfig('{"version":1}')).toEqual({ shortLinks: [] })
  })

  it.each([
    ['bad json', 'nope'],
    ['wrong version', JSON.stringify({ ...valid, version: 2 })],
    ['bad GA4 id', JSON.stringify({ ...valid, ga4Id: 'UA-1234' })],
    ['uppercase source', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '/', source: 'LinkedIn' }] })],
    ['protocol-relative target', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '//evil.com', source: 'x' }] })],
    ['absolute target', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: 'https://evil.com', source: 'x' }] })],
    ['route-pattern characters in the target', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '/guides/a:b', source: 'x' }] })],
    ['parens in the target', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '/x(1)', source: 'x' }] })],
    ['a second hash', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '/p#a#b', source: 'x' }] })],
    ['backslash target', JSON.stringify({ ...valid, shortLinks: [{ code: 'a', to: '/\\evil.com', source: 'x' }] })],
    [
      'duplicate code',
      JSON.stringify({
        ...valid,
        shortLinks: [
          { code: 'a', to: '/', source: 'x' },
          { code: 'a', to: '/b', source: 'x' },
        ],
      }),
    ],
  ])('rejects the whole file: %s', (_name, text) => {
    expect(parseMeasurementConfig(text)).toEqual({ shortLinks: [] })
  })
})

describe('buildShortLinkRedirects', () => {
  it('appends UTMs as a temporary redirect', () => {
    expect(
      buildShortLinkRedirects([{ code: 'li-a', to: '/services/tax', source: 'linkedin', campaign: 'dec' }])
    ).toEqual([
      {
        source: '/r/li-a',
        destination: '/services/tax?utm_source=linkedin&utm_medium=social&utm_campaign=dec',
        permanent: false,
      },
    ])
  })

  it('keeps an existing query and the hash in place', () => {
    const [r] = buildShortLinkRedirects([{ code: 'x', to: '/p?a=1#faq', source: 'fb', campaign: 'x' }])
    expect(r.destination).toBe('/p?a=1&utm_source=fb&utm_medium=social&utm_campaign=x#faq')
  })
})
