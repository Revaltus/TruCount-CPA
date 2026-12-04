import { Section } from './Section'
import { InlineProse } from './InlineProse'
import { Card, CardContent } from '@/components/ui/card'
import { Image } from '@/components/ui/skeleton-image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { MD_LINK_COMPONENTS } from '@/lib/markdown-components'
import { cn } from '@/lib/utils'
import { resolveImageSrc } from '@/lib/assembly/resolve-image'
import type { TeamGridProps } from '@/lib/assembly/extract-block-props'
import { layoutSlot } from './layout-slot'

export type { TeamGridProps }

type Member = TeamGridProps['members'][number]

// Inside the card's overflow-hidden box, so the focus outline sits on the inner
// edge (a ring or offset would be clipped); outlines paint above the photo.
const LINK_CLASS =
  'group block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

/** The member's bio-page link (Next Link for site paths). `link` is already
 * vetted by safeTeamLink: a `/…` path or an http(s) URL. */
function MemberLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return href.startsWith('/') ? (
    <Link href={href} className={LINK_CLASS} itemProp="url" aria-label={label}>
      {children}
    </Link>
  ) : (
    <a href={href} className={LINK_CLASS} itemProp="url" aria-label={label}>
      {children}
    </a>
  )
}

export function TeamGrid({ variant, heading, intro, members }: TeamGridProps) {
  // Nothing parsed (and no intro to show): render nothing rather than an
  // empty heading shell.
  if (!members?.length && !intro?.trim()) return null
  const colsClass =
    variant === '4-col'
      ? 'sm:grid-cols-2 lg:grid-cols-4'
      : variant === '2-col'
      ? 'sm:grid-cols-2'
      : 'sm:grid-cols-2 lg:grid-cols-3'
  // 'list' (2026.09.9): default markup + data-layout + slot hooks; the rows come
  // from src/styles/block-layouts.css (shared with the site-wide team preset).
  // 'gallery' (2026.09.18): the same markup again (its extractor already dropped
  // the bios); block-layouts.css sets the 2 / 3 / 4 columns. Its data-layout
  // keeps the site-wide team preset off the section.
  const layout = variant === 'list' || variant === 'gallery' ? variant : undefined

  const media = (member: Member, linked: boolean) => (
    <div className="relative aspect-[4/5] bg-muted shrink-0" data-c5-slot={layoutSlot(layout, 'media')}>
      {member.photo ? (
        <Image
          src={resolveImageSrc(member.photo)!}
          alt={member.photo_alt ?? `Photo of ${member.name}`}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          {...(linked ? { itemProp: 'image' } : {})}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted-foreground text-sm">
          {member.name}
        </div>
      )}
    </div>
  )

  const name = (member: Member, linked: boolean) => (
    <h3
      className={cn(
        'font-heading font-semibold text-lg text-foreground',
        linked && 'group-hover:text-primary group-hover:underline underline-offset-4'
      )}
      itemProp="name"
    >
      {member.name}
      {member.credentials && (
        <span className="font-normal text-foreground/60">, {member.credentials}</span>
      )}
    </h3>
  )

  const title = (member: Member) =>
    member.title && (
      <p className="mt-0.5 text-sm text-foreground/60" itemProp="jobTitle">{member.title}</p>
    )

  // A gallery member has no bio (extractTeamGridProps drops it).
  const bio = (member: Member) =>
    member.bio && (
      <div className="prose prose-sm prose-neutral mt-3 max-w-none text-foreground/75 leading-relaxed prose-p:my-0 prose-a:text-primary prose-a:underline" itemProp="description">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD_LINK_COMPONENTS}>{member.bio}</ReactMarkdown>
      </div>
    )

  return (
    <Section dataBlock="team-grid" dataLayout={layout}>
      <header className="max-w-2xl mx-auto text-center">
        <h2
          className="font-heading text-3xl md:text-4xl font-semibold text-foreground"
        >
          {heading}
        </h2>
        {intro && (
          <InlineProse text={intro} className="mt-3 text-foreground/70 leading-relaxed" />
        )}
      </header>
      <div className={cn('mt-12 grid gap-8', colsClass)} data-c5-slot={layoutSlot(layout, 'items')}>
        {members.map((member, i) => (
          <article key={i} className="h-full" itemScope itemType="https://schema.org/Person" data-c5-slot={layoutSlot(layout, 'item')}>
            {member.link ? (
              // Linked (2026.09.18): photo + name are ONE link to the bio page;
              // title and bio stay outside it (a bio may hold its own links).
              <Card className="h-full flex flex-col overflow-hidden">
                <MemberLink href={member.link} label={member.credentials ? `${member.name}, ${member.credentials}` : member.name}>
                  {media(member, true)}
                  <div className="p-5 pb-0">{name(member, true)}</div>
                </MemberLink>
                <CardContent className="p-5 pt-0 flex-1" data-c5-slot={layoutSlot(layout, 'body')}>
                  {title(member)}
                  {bio(member)}
                </CardContent>
              </Card>
            ) : (
              <Card className="h-full flex flex-col overflow-hidden">
                {media(member, false)}
                <CardContent className="p-5 flex-1" data-c5-slot={layoutSlot(layout, 'body')}>
                  {name(member, false)}
                  {title(member)}
                  {bio(member)}
                </CardContent>
              </Card>
            )}
          </article>
        ))}
      </div>
    </Section>
  )
}
