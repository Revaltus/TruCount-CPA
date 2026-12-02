import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/cache', () => ({ cacheLife: () => {} }))

import { getPost, listPostSlugs, listPostsMeta, relatedPosts } from './get-post'

let root: string

function post(slug: string, date: string): string {
  return `---\ntitle: "${slug}"\nslug: ${slug}\nexcerpt: "x"\ndate: "${date}"\n---\n\nBody of ${slug}\n`
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'posts-'))
  mkdirSync(path.join(root, 'content', 'posts'), { recursive: true })
  const dir = path.join(root, 'content', 'posts')
  writeFileSync(path.join(dir, 'past.md'), post('past', '2026-11-01'))
  writeFileSync(path.join(dir, 'today.md'), post('today', '2026-12-02'))
  writeFileSync(path.join(dir, 'future.md'), post('future', '2026-12-03'))
  vi.spyOn(process, 'cwd').mockReturnValue(root)
  vi.useFakeTimers().setSystemTime(new Date('2026-12-02T17:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  rmSync(root, { recursive: true, force: true })
})

describe('future-dated posts', () => {
  it('getPost hides a future post but returns live ones', async () => {
    expect(await getPost('future')).toBeNull()
    expect(await getPost('past')).not.toBeNull()
    expect(await getPost('today')).not.toBeNull()
  })
  it('keeps a post with a bare `date:` line (empty date = live)', async () => {
    writeFileSync(
      path.join(root, 'content', 'posts', 'nodate.md'),
      '---\ntitle: "nodate"\nslug: nodate\nexcerpt: "x"\ndate:\n---\n\nBody\n',
    )
    expect(await getPost('nodate')).not.toBeNull()
    expect(await listPostSlugs()).toContain('nodate')
  })
  it('listPostSlugs returns only live slugs', async () => {
    expect((await listPostSlugs()).sort()).toEqual(['past', 'today'])
  })
  it('listPostsMeta excludes future posts', async () => {
    const slugs = (await listPostsMeta()).map((p) => p.slug)
    expect(slugs).not.toContain('future')
    expect(slugs).toContain('today')
  })
  it('relatedPosts excludes future posts', async () => {
    const slugs = (await relatedPosts('past')).map((p) => p.slug)
    expect(slugs).not.toContain('future')
    expect(slugs).toContain('today')
  })
})
