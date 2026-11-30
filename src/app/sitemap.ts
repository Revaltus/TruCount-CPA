import type { MetadataRoute } from 'next'
import { cacheLife } from 'next/cache'
import { listPageSlugs } from '@/lib/content/get-page'
import { listPostsMeta } from '@/lib/content/get-post'
import { getBlogConfig } from '@/lib/content/get-blog-config'
import { getCategories } from '@/lib/content/get-categories'
import { presentCategories } from '@/lib/content/filter-posts'
import { isReservedPostSlug } from '@/lib/content/blog-config'
import { categoryPath } from '@/lib/content/category-path'
import { getLastmodMap } from '@/lib/content/get-lastmod'
import { latestDate, pageContentPath, postLastModified } from '@/lib/content/lastmod'
import { siteConfig } from '../../site.config'

// lastModified comes only from content/lastmod.json (or a post's own date).
// A URL with no recorded date gets no <lastmod> at all — never the build time.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache'
  cacheLife('max')
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, '')
  const [slugs, allPosts, blog, categories, lastmod] = await Promise.all([
    listPageSlugs(),
    listPostsMeta(),
    getBlogConfig(),
    getCategories(),
    getLastmodMap(),
  ])
  const withDate = (d: Date | undefined) => (d ? { lastModified: d } : {})
  // A post slugged `category` is shadowed by the category route — never list it.
  const posts = allPosts.filter((p) => !isReservedPostSlug(p.slug))

  // listPageSlugs already excludes 'home' (it's served from app/page.tsx).
  // Each remaining slug is one URL segment with '--' as path separator.
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      ...withDate(lastmod.get(pageContentPath('home'))),
      changeFrequency: 'monthly',
      priority: 1.0,
    },
    ...slugs.map(slug => ({
      url: `${baseUrl}/${slug.replace(/--/g, '/')}`,
      ...withDate(lastmod.get(pageContentPath(slug))),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]

  // Only surface the blog index + posts when at least one post exists —
  // otherwise the index is a no-content empty state and search engines should
  // ignore it.
  if (posts.length > 0) {
    const postDates = new Map(
      posts.map((p) => [p.slug, postLastModified(lastmod, p.slug, p.frontmatter.date)])
    )
    entries.push({
      url: `${baseUrl}${blog.path}`,
      ...withDate(latestDate([...postDates.values()])),
      changeFrequency: 'weekly',
      priority: 0.6,
    })
    for (const p of posts) {
      entries.push({
        url: `${baseUrl}${blog.path}/${p.slug}`,
        ...withDate(postDates.get(p.slug)),
        changeFrequency: 'monthly',
        priority: 0.5,
      })
    }
    // Category pages, only for categories that have at least one post.
    for (const c of presentCategories(posts, categories)) {
      entries.push({
        url: `${baseUrl}${categoryPath(blog.path, c.slug)}`,
        ...withDate(
          latestDate(posts.filter((p) => p.categories.includes(c.id)).map((p) => postDates.get(p.slug)))
        ),
        changeFrequency: 'weekly',
        priority: 0.5,
      })
    }
  }

  return entries
}
