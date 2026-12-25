import OpenGraphProfile from '@components/seo/OpenGraphProfile.astro'
import { getDefaultAuthor } from '@utils/author'
import { getDefaultSite } from '@utils/site'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { beforeAll, describe, expect, test } from 'vitest'

describe('openGraphProfile', () => {
  let author: Awaited<ReturnType<typeof getDefaultAuthor>>
  let html: string

  beforeAll(async () => {
    const site = await getDefaultSite()
    const entry = await getDefaultAuthor()
    const avatar = { src: '/avatar.jpg', width: 400, height: 400, format: 'jpg' as const }
    author = { ...entry, data: { ...entry.data, avatar } }

    const container = await AstroContainer.create()
    html = await container.renderToString(OpenGraphProfile, { props: { author, site } })
  })

  test('that it has the profile type', () => {
    expect(html).toContain('property="og:type" content="profile"')
  })

  test('that it contains the first name', () => {
    expect(html).toContain(`property="profile:first_name" content="${author.data.givenName}"`)
  })

  test('that it contains the last name', () => {
    expect(html).toContain(`property="profile:last_name" content="${author.data.familyName}"`)
  })

  test('that it contains the username', () => {
    expect(html).toContain(`property="profile:username" content="${author.id}"`)
  })
})
