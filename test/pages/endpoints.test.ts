import { GET as getFuse } from '@pages/fuse.json'
import { GET as getKeybase } from '@pages/keybase.txt'
import { GET as getRobots } from '@pages/robots.txt'
import { GET as getManifest } from '@pages/site.webmanifest'
import { getSearchIndexPayload } from '@utils/search'
import { getDefaultSite } from '@utils/site'
import type { APIContext } from 'astro'
import { describe, expect, test } from 'vitest'

const call = async (handler: (context: APIContext) => Response | Promise<Response>) =>
  await handler({} as APIContext)

describe('robots.txt', () => {
  test('that it is plain text with the sitemap', async () => {
    const response = await call(getRobots)
    const body = await response.text()

    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(body).toContain('User-agent: *')
    expect(body).toContain('Sitemap: http://localhost:4321/sitemap-index.xml')
    expect(body).toContain('Host: localhost:4321')
  })
})

describe('site.webmanifest', () => {
  test('that it is json describing the site', async () => {
    const site = await getDefaultSite()
    const response = await call(getManifest)
    const manifest = await response.json()

    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(manifest.id).toBe(site.id)
    expect(manifest.name).toBe(site.data.title)
    expect(manifest.theme_color).toBe(site.data.theme)
    expect(manifest.icons.length).toBeGreaterThan(0)
  })
})

describe('keybase.txt', () => {
  test('that it is plain text with the claim', async () => {
    const response = await call(getKeybase)
    const body = await response.text()

    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(body).toContain('I hereby claim')
    expect(body).toContain('richwklein')
  })
})

describe('fuse.json', () => {
  test('that it is json with the search index', async () => {
    const payload = await getSearchIndexPayload()
    const response = await call(getFuse)
    const body = await response.json()

    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(body.list).toEqual(JSON.parse(JSON.stringify(payload.list)))
    expect(body.index).toBeDefined()
  })
})
