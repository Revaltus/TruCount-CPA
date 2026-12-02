import { promises as fs } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { cacheLife } from 'next/cache'
import { PostFrontmatterSchema, type PostFrontmatter } from './post-frontmatter-schema'
import { stripGeneratorNotesFromBody } from './strip-generator-notes'
import { getCategories } from './get-categories'
import { resolvePostCategoryIds } from './categories'
import { isPostLive } from './post-visibility'

const POSTS_DIR = () => path.join(process.cwd(), 'content', 'posts')

export type Post = {
  slug: string
  frontmatter: PostFrontmatter
  /** Category ids filtered to those in categories.json ([] when none/unknown). */
  categories: string[]
  body: string
}

export type PostMeta = {
  slug: string
  frontmatter: PostFrontmatter
  categories: string[]
}

/**
 * Every post filename slug (minus `.md`) in content/posts/, including
 * future-dated posts. Returns an empty array — never throws — when the
 * directory doesn't exist (fresh-clone state, before any insights are unpacked).
 */
async function listPostFileSlugs(): Promise<string[]> {
  try {
    const entries = await fs.readdir(POSTS_DIR())
    return entries.filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))
  } catch {
    return []
  }
}

/**
 * List the slugs (filename minus `.md`) of live posts in content/posts/.
 * Future-dated posts are excluded until a rebuild on or after their date
 * (America/New_York). Returns an empty array — never throws — when the
 * directory doesn't exist.
 */
export async function listPostSlugs(): Promise<string[]> {
  'use cache'
  cacheLife('max')
  const slugs = await listPostFileSlugs()
  const posts = await Promise.all(slugs.map((slug) => getPost(slug)))
  return slugs.filter((_, i) => posts[i] !== null)
}

/**
 * Read a single post by slug. Returns null when the file is missing; the page
 * handler translates null into notFound(). Missing-file must be a return
 * value, not a throw, because errors thrown inside a 'use cache' scope are
 * not cacheable and escalate unknown-slug requests from 404 to 500 under
 * cacheComponents' runtime prerender — see getPageMarkdown in get-page.ts
 * for the full rationale. Malformed frontmatter (Zod) still throws: that's a
 * genuine content bug, caught by `npm run validate` at CI time.
 * A future-dated post also returns null (hidden until a rebuild on or after
 * its date, America/New_York).
 */
export async function getPost(slug: string): Promise<Post | null> {
  'use cache'
  cacheLife('max')
  const filePath = path.join(POSTS_DIR(), `${slug}.md`)
  let raw: string
  try {
    raw = await fs.readFile(filePath, 'utf-8')
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw err
  }
  // A single post with malformed YAML frontmatter or an invalid shape must not
  // 500 the detail route (and, via listPostsMeta, take down the whole build).
  // Treat it like a missing file — return null so the handler renders notFound()
  // — and warn so the bad deliverable is still visible in build logs / CI.
  let parsed: matter.GrayMatterFile<string>
  try {
    parsed = matter(raw)
  } catch (err) {
    console.warn(`[get-post] Skipping ${slug}.md — invalid YAML frontmatter:`, err instanceof Error ? err.message.split('\n')[0] : err)
    return null
  }
  const result = PostFrontmatterSchema.safeParse(parsed.data)
  if (!result.success) {
    console.warn(`[get-post] Skipping ${slug}.md — frontmatter failed validation:`, result.error.issues.map((i) => i.path.join('.')).join(', '))
    return null
  }
  const frontmatter = result.data
  if (!isPostLive(frontmatter.date)) return null
  return {
    slug: frontmatter.slug || slug,
    frontmatter,
    categories: resolvePostCategoryIds(frontmatter.categories, await getCategories()),
    // A page relocated into content/posts/ still carries the platform's
    // "## SEO & AIO Metadata" / "## Structured Data" review trailer — never
    // render it (strip-generator-notes.ts).
    body: stripGeneratorNotesFromBody(parsed.content).body,
  }
}

/**
 * Lightweight metadata-only listing for the /insights index: reads every
 * post's frontmatter (skips the body) and returns them sorted newest-first by
 * `date` (string compare works for ISO YYYY-MM-DD).
 */
export async function listPostsMeta(): Promise<PostMeta[]> {
  'use cache'
  cacheLife('max')
  const slugs = await listPostFileSlugs()
  // Reuse getPost's resilient read: it returns null (and warns) for a post with
  // malformed YAML or an invalid frontmatter shape rather than throwing. One bad
  // deliverable must not take down /resources, feed.xml, or llms.txt — the pages
  // that aggregate every post — so we skip it here instead of aborting the build.
  const posts = await Promise.all(slugs.map((slug) => getPost(slug)))
  const entries: PostMeta[] = posts
    .filter((p): p is Post => p !== null)
    .map((p) => ({ slug: p.slug, frontmatter: p.frontmatter, categories: p.categories }))
  return entries.sort((a, b) => {
    const da = a.frontmatter.date || ''
    const db = b.frontmatter.date || ''
    return db.localeCompare(da)
  })
}

/**
 * Up to three related posts for the detail page: tag-overlap matches first,
 * padded with the most recent remaining posts. Excludes the current slug.
 */
export async function relatedPosts(slug: string, tags?: string[]): Promise<PostMeta[]> {
  'use cache'
  cacheLife('max')
  const others = (await listPostsMeta()).filter((p) => p.slug !== slug)
  if (others.length === 0) return []
  const tagSet = new Set((tags ?? []).map((t) => t.toLowerCase()))
  const scored = others.map((p) => ({
    post: p,
    shared: (p.frontmatter.tags ?? []).filter((t) => tagSet.has(t.toLowerCase())).length,
  }))
  const matched = scored.filter((s) => s.shared > 0).sort((a, b) => b.shared - a.shared)
  const rest = scored.filter((s) => s.shared === 0)
  return [...matched, ...rest].slice(0, 3).map((s) => s.post)
}
