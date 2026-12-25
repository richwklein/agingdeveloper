import { GET as getAtom } from '@pages/atom.xml'
import { GET as getJson } from '@pages/feed.json'
import { GET as getRss } from '@pages/rss.xml'
import type { APIContext } from 'astro'
import { describe, expect, test, vi } from 'vitest'

vi.mock('@utils/feed', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@utils/feed')>()),
  getFeed: vi.fn(async () => ({
    rss2: () => '<rss>stub</rss>',
    atom1: () => '<feed>stub</feed>',
    json1: () => '{"stub":true}',
  })),
}))

const call = async (handler: (context: APIContext) => Response | Promise<Response>) =>
  await handler({} as APIContext)

describe('feed endpoints', () => {
  test('that rss.xml returns the rss feed', async () => {
    const response = await call(getRss)

    expect(response.headers.get('Content-Type')).toBe('application/xml; charset=utf-8')
    expect(await response.text()).toBe('<rss>stub</rss>')
  })

  test('that atom.xml returns the atom feed', async () => {
    const response = await call(getAtom)

    expect(response.headers.get('Content-Type')).toBe('application/atom+xml; charset=utf-8')
    expect(await response.text()).toBe('<feed>stub</feed>')
  })

  test('that feed.json returns the json feed', async () => {
    const response = await call(getJson)

    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(await response.text()).toBe('{"stub":true}')
  })
})
