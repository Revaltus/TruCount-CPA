import { describe, expect, it } from 'vitest'
import { buildPageSchemas } from './SchemaScript'
import type { PageManifest } from '@/lib/assembly/parse-page-md'
import type { BrandJson } from '@/lib/brand/types'

const BASE = 'https://www.example.com'

function manifest(overrides: Partial<PageManifest> = {}): PageManifest {
  return {
    url: '/services',
    title: 'Services',
    meta_title: 'Services',
    meta_description: 'What we offer.',
    target_keyword: 'services',
    canonical_url: 'https://www.example.com/services',
    schema_markup: 'WebPage',
    hero_block: 'page-header',
    sections: [],
    ...overrides,
  }
}

function brand(overrides: Partial<BrandJson> = {}): BrandJson {
  return {
    firm: { name: 'Example Firm' },
    contact: {},
    palette: {
      primary: '#000',
      secondary: '#111',
      complementary: '#222',
      action: '#333',
      nearBlack: '#000',
      nearWhite: '#fff',
    },
    social: [],
    certifications: [],
    logo: { primary: 'logo.png', alt: 'Example Firm' },
    ...overrides,
  }
}

function byType(schemas: Record<string, unknown>[], type: string) {
  return schemas.find(s => s['@type'] === type)
}

describe('buildPageSchemas', () => {
  it('emits answer_block as the page abstract', () => {
    const schemas = buildPageSchemas(
      manifest({ answer_block: 'We file taxes year-round, not just in April.' }),
      brand(),
      BASE
    )
    expect(byType(schemas, 'WebPage')?.abstract).toBe(
      'We file taxes year-round, not just in April.'
    )
  })

  it('omits abstract when there is no answer_block', () => {
    const schemas = buildPageSchemas(manifest(), brand(), BASE)
    expect(byType(schemas, 'WebPage')).not.toHaveProperty('abstract')
  })

  it('emits FAQPage from faq_block', () => {
    const schemas = buildPageSchemas(
      manifest({ faq_block: [{ question: 'Q1?', answer: 'A1.' }] }),
      brand(),
      BASE
    )
    const faq = byType(schemas, 'FAQPage') as { mainEntity?: Array<Record<string, unknown>> }
    expect(faq?.mainEntity?.[0]).toMatchObject({
      '@type': 'Question',
      name: 'Q1?',
      acceptedAnswer: { '@type': 'Answer', text: 'A1.' },
    })
  })

  it('adds postal address for LocalBusiness pages', () => {
    const schemas = buildPageSchemas(
      manifest({ schema_markup: 'LocalBusiness' }),
      brand({
        contact: {
          address: { street: '1 Main St', city: 'Town', state: 'MA', zip: '01879' },
          phone: '978-555-0100',
          email: 'hi@example.com',
        },
      }),
      BASE
    )
    const biz = byType(schemas, 'LocalBusiness') as Record<string, unknown>
    expect(biz?.address).toMatchObject({ '@type': 'PostalAddress', addressLocality: 'Town' })
    expect(biz?.telephone).toBe('978-555-0100')
  })

  it('includes a BreadcrumbList for non-home pages', () => {
    const schemas = buildPageSchemas(manifest({ url: '/services' }), brand(), BASE)
    expect(byType(schemas, 'BreadcrumbList')).toBeTruthy()
  })

  it('prefers emitted json_ld over the frontmatter builder', () => {
    const schemas = buildPageSchemas(
      manifest({
        json_ld: [
          { '@type': 'AccountingService', name: 'Example — Bel Air', areaServed: 'Harford County' },
          { '@type': 'FAQPage', mainEntity: [] },
        ],
      }),
      brand(),
      BASE
    )
    expect(byType(schemas, 'AccountingService')?.areaServed).toBe('Harford County')
    // The frontmatter WebPage node must NOT also be emitted when json_ld wins.
    expect(byType(schemas, 'WebPage')).toBeUndefined()
  })

  it('drops site-wide Organization/WebSite from emitted json_ld (layout owns them)', () => {
    const schemas = buildPageSchemas(
      manifest({
        json_ld: [
          { '@type': 'Organization', name: 'Example Firm' },
          { '@type': 'WebSite', name: 'Example Firm' },
          { '@type': 'AccountingService', name: 'Example' },
        ],
      }),
      brand(),
      BASE
    )
    expect(byType(schemas, 'Organization')).toBeUndefined()
    expect(byType(schemas, 'WebSite')).toBeUndefined()
    expect(byType(schemas, 'AccountingService')).toBeTruthy()
  })

  it('falls back to the frontmatter builder when emitted json_ld is only site-wide nodes', () => {
    const schemas = buildPageSchemas(
      manifest({ json_ld: [{ '@type': 'Organization', name: 'Example Firm' }] }),
      brand(),
      BASE
    )
    expect(byType(schemas, 'WebPage')).toBeTruthy()
  })
})

describe('withDateModified', () => {
  it('stamps only WebPage-family nodes, never overwriting', async () => {
    const { withDateModified } = await import('./SchemaScript')
    const d = new Date('2026-11-30T12:00:00.000Z')
    const out = withDateModified(
      [
        { '@type': 'AboutPage' },
        { '@type': 'AccountingService' },
        { '@type': 'WebPage', dateModified: '2020-01-01' },
      ],
      d,
      {}
    )
    expect(out[0]['dateModified']).toBe('2026-11-30T12:00:00.000Z')
    expect(out[1]['dateModified']).toBeUndefined()
    expect(out[2]['dateModified']).toBe('2020-01-01')
    expect(withDateModified([{ '@type': 'WebPage' }], undefined, {})[0]['dateModified']).toBeUndefined()
  })

  it('adds a minimal WebPage node when the graph has none', async () => {
    const { withDateModified } = await import('./SchemaScript')
    const out = withDateModified([{ '@type': 'LocalBusiness' }], new Date('2026-11-30T00:00:00.000Z'), {
      url: 'https://x.com/',
      name: 'Home',
    })
    expect(out).toHaveLength(2)
    expect(out[1]).toMatchObject({ '@type': 'WebPage', url: 'https://x.com/', name: 'Home', dateModified: '2026-11-30T00:00:00.000Z' })
  })
})
