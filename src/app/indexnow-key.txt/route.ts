import { getMeasurementConfig } from '@/lib/content/get-measurement-config'

/**
 * IndexNow key file. The onboarding app pings IndexNow with
 * `keyLocation=https://<site>/indexnow-key.txt`; the engines fetch this URL to
 * confirm the site owns the key. 404 when no key is configured.
 */
export async function GET(): Promise<Response> {
  const { indexNowKey } = await getMeasurementConfig()
  if (!indexNowKey) return new Response('Not found\n', { status: 404 })
  return new Response(indexNowKey, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
