import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TeamGrid, type TeamGridProps } from './TeamGrid'
import { extractTeamGridProps } from '@/lib/assembly/extract-block-props'

/**
 * 2026.09.18: `link:` members (photo + name = one link to the bio page) and the
 * `gallery` variant. Unlinked cards must stay byte-identical (R1): the goldens
 * below were rendered from the 2026.09.17 component.
 */
const members: TeamGridProps['members'] = [
  { name: 'Ron Lague', credentials: 'PFS', title: 'Managing Partner', photo: 'ron.jpg', photo_alt: 'Photo of Ron Lague', bio: 'Ron has led since [1985](/history).' },
  { name: 'Jane Smith', title: 'Senior Accountant', bio: 'Jane has 15 years.' },
]
const html = (variant: TeamGridProps['variant'], m = members) =>
  renderToStaticMarkup(createElement(TeamGrid, { variant, heading: 'Team', intro: 'Meet us.', members: m }))

const GOLDEN_3COL = "<section data-block=\"team-grid\" data-c5-spacing=\"normal\" class=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20\"><header class=\"max-w-2xl mx-auto text-center\"><h2 class=\"font-heading text-3xl md:text-4xl font-semibold text-foreground\">Team</h2><div class=\"prose max-w-none mt-3 text-foreground/70 leading-relaxed\"><p>Meet us.</p></div></header><div class=\"mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3\"><article class=\"h-full\" itemScope=\"\" itemType=\"https://schema.org/Person\"><div class=\"rounded-lg border bg-card text-card-foreground shadow-sm h-full flex flex-col overflow-hidden\"><div class=\"relative aspect-[4/5] bg-muted shrink-0\"><span aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 animate-pulse bg-muted transition-opacity duration-500\"></span><img alt=\"Photo of Ron Lague\" loading=\"lazy\" decoding=\"async\" data-nimg=\"fill\" class=\"object-cover\" style=\"position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent\" sizes=\"(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw\" srcSet=\"/_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=256&amp;q=75 256w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=384&amp;q=75 384w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=640&amp;q=75 640w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=750&amp;q=75 750w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=828&amp;q=75 828w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1080&amp;q=75 1080w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1200&amp;q=75 1200w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1920&amp;q=75 1920w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=2048&amp;q=75 2048w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=3840&amp;q=75 3840w\" src=\"/_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=3840&amp;q=75\"/></div><div class=\"p-5 flex-1\"><h3 class=\"font-heading font-semibold text-lg text-foreground\" itemProp=\"name\">Ron Lague<span class=\"font-normal text-foreground/60\">, PFS</span></h3><p class=\"mt-0.5 text-sm text-foreground/60\" itemProp=\"jobTitle\">Managing Partner</p><div class=\"prose prose-sm prose-neutral mt-3 max-w-none text-foreground/75 leading-relaxed prose-p:my-0 prose-a:text-primary prose-a:underline\" itemProp=\"description\"><p>Ron has led since <a node=\"[object Object]\" href=\"/history\">1985</a>.</p></div></div></div></article><article class=\"h-full\" itemScope=\"\" itemType=\"https://schema.org/Person\"><div class=\"rounded-lg border bg-card text-card-foreground shadow-sm h-full flex flex-col overflow-hidden\"><div class=\"relative aspect-[4/5] bg-muted shrink-0\"><div class=\"absolute inset-0 grid place-items-center text-muted-foreground text-sm\">Jane Smith</div></div><div class=\"p-5 flex-1\"><h3 class=\"font-heading font-semibold text-lg text-foreground\" itemProp=\"name\">Jane Smith</h3><p class=\"mt-0.5 text-sm text-foreground/60\" itemProp=\"jobTitle\">Senior Accountant</p><div class=\"prose prose-sm prose-neutral mt-3 max-w-none text-foreground/75 leading-relaxed prose-p:my-0 prose-a:text-primary prose-a:underline\" itemProp=\"description\"><p>Jane has 15 years.</p></div></div></div></article></div></section>"
const GOLDEN_LIST = "<section data-block=\"team-grid\" data-layout=\"list\" data-c5-spacing=\"normal\" class=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20\"><header class=\"max-w-2xl mx-auto text-center\"><h2 class=\"font-heading text-3xl md:text-4xl font-semibold text-foreground\">Team</h2><div class=\"prose max-w-none mt-3 text-foreground/70 leading-relaxed\"><p>Meet us.</p></div></header><div class=\"mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3\" data-c5-slot=\"items\"><article class=\"h-full\" itemScope=\"\" itemType=\"https://schema.org/Person\" data-c5-slot=\"item\"><div class=\"rounded-lg border bg-card text-card-foreground shadow-sm h-full flex flex-col overflow-hidden\"><div class=\"relative aspect-[4/5] bg-muted shrink-0\" data-c5-slot=\"media\"><span aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 animate-pulse bg-muted transition-opacity duration-500\"></span><img alt=\"Photo of Ron Lague\" loading=\"lazy\" decoding=\"async\" data-nimg=\"fill\" class=\"object-cover\" style=\"position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent\" sizes=\"(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw\" srcSet=\"/_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=256&amp;q=75 256w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=384&amp;q=75 384w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=640&amp;q=75 640w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=750&amp;q=75 750w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=828&amp;q=75 828w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1080&amp;q=75 1080w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1200&amp;q=75 1200w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=1920&amp;q=75 1920w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=2048&amp;q=75 2048w, /_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=3840&amp;q=75 3840w\" src=\"/_next/image?url=%2Fcontent-assets%2Fron.jpg&amp;w=3840&amp;q=75\"/></div><div class=\"p-5 flex-1\" data-c5-slot=\"body\"><h3 class=\"font-heading font-semibold text-lg text-foreground\" itemProp=\"name\">Ron Lague<span class=\"font-normal text-foreground/60\">, PFS</span></h3><p class=\"mt-0.5 text-sm text-foreground/60\" itemProp=\"jobTitle\">Managing Partner</p><div class=\"prose prose-sm prose-neutral mt-3 max-w-none text-foreground/75 leading-relaxed prose-p:my-0 prose-a:text-primary prose-a:underline\" itemProp=\"description\"><p>Ron has led since <a node=\"[object Object]\" href=\"/history\">1985</a>.</p></div></div></div></article><article class=\"h-full\" itemScope=\"\" itemType=\"https://schema.org/Person\" data-c5-slot=\"item\"><div class=\"rounded-lg border bg-card text-card-foreground shadow-sm h-full flex flex-col overflow-hidden\"><div class=\"relative aspect-[4/5] bg-muted shrink-0\" data-c5-slot=\"media\"><div class=\"absolute inset-0 grid place-items-center text-muted-foreground text-sm\">Jane Smith</div></div><div class=\"p-5 flex-1\" data-c5-slot=\"body\"><h3 class=\"font-heading font-semibold text-lg text-foreground\" itemProp=\"name\">Jane Smith</h3><p class=\"mt-0.5 text-sm text-foreground/60\" itemProp=\"jobTitle\">Senior Accountant</p><div class=\"prose prose-sm prose-neutral mt-3 max-w-none text-foreground/75 leading-relaxed prose-p:my-0 prose-a:text-primary prose-a:underline\" itemProp=\"description\"><p>Jane has 15 years.</p></div></div></div></article></div></section>"

describe('TeamGrid', () => {
  it('unlinked cards render exactly as 2026.09.17', () => {
    expect(html('3-col')).toBe(GOLDEN_3COL)
    expect(html('list')).toBe(GOLDEN_LIST)
  })

  it('a linked member: photo + name inside ONE link with url/image microdata; title and bio outside it', () => {
    const out = html('3-col', [{ ...members[0], link: '/about/ron-lague' }])
    const links = out.match(/<a [^>]*href="\/about\/ron-lague"[^>]*>[\s\S]*?<\/a>/g) ?? []
    expect(links).toHaveLength(1)
    const link = links[0]
    expect(link).toContain('itemProp="url"')
    expect(link).toMatch(/<img[^>]*itemProp="image"/)
    expect(link).toContain('itemProp="name"')
    expect(link).toContain('focus-visible:outline-2')
    expect(link).toContain('aria-label="Ron Lague, PFS"')
    expect(link).not.toContain('Managing Partner')
    expect(link).not.toContain('Ron has led')
    expect(out).toContain('itemProp="jobTitle"')
    expect(out).toContain('href="/history"') // the bio's own link is not nested in the card link
  })

  it('an http(s) link renders a plain anchor', () => {
    const out = html('3-col', [{ name: 'A', link: 'https://firm.com/a' }])
    expect(out).toMatch(/<a [^>]*href="https:\/\/firm.com\/a"/)
  })

  it('gallery (via the extractor): data-layout + slots, title shown, bio never rendered, placeholder kept', () => {
    const content = '### Ron Lague, PFS\nphoto: ron.jpg\nlink: /about/ron-lague\nManaging Partner\nRon has led since 1985.\n\n### No Photo\nlink: /about/no-photo\nAssociate'
    const props = extractTeamGridProps({ blockId: 'team-grid', heading: 'Team', content, position: 0, variant: 'gallery' })
    const out = renderToStaticMarkup(createElement(TeamGrid, props))
    expect(out).toMatch(/^<section[^>]*data-layout="gallery"/)
    expect(out).toContain('data-c5-slot="items"')
    expect(out).toContain('Managing Partner')
    expect(out).not.toContain('Ron has led')
    expect(out).not.toContain('itemProp="description"')
    expect(out).toContain('aspect-[4/5] bg-muted') // no-photo placeholder kept
    expect(out).toMatch(/itemProp="jobTitle">Associate</)
    expect(out.match(/itemProp="url"/g)).toHaveLength(2)
  })
})
