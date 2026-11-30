import { promises as fs } from 'node:fs'
import path from 'node:path'
import { cacheLife } from 'next/cache'
import { parseLastmod, type LastmodMap } from './lastmod'

export async function getLastmodMap(): Promise<LastmodMap> {
  'use cache'
  cacheLife('max')
  try {
    return parseLastmod(await fs.readFile(path.join(process.cwd(), 'content', 'lastmod.json'), 'utf-8'))
  } catch {
    return new Map()
  }
}
