import OpenGraphArticle from '@components/seo/OpenGraphArticle.astro'
import { buildUrl } from '@utils/misc'
import { getDefaultSite } from '@utils/site'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import type { CollectionEntry } from 'astro:content'
import { getEntry } from 'astro:content'
import { beforeAll, describe, expect, test } from 'vitest'

describe('openGraphArticle', () => {
  let site: CollectionEntry<'site'>
  let article: CollectionEntry<'article'>
  let modified: CollectionEntry<'article'>

  const render = async (entry: CollectionEntry<'article'>) => {
    const container = await AstroContainer.create()
    return await container.renderToString(OpenGraphArticle, { props: { article: entry, site } })
  }

  const withImage = (entry: CollectionEntry<'article'>): CollectionEntry<'article'> => {
    const image = { src: '/featured.jpg', width: 1200, height: 630, format: 'jpg' as const }
    return {
      ...entry,
      data: { ...entry.data, featured: { ...entry.data.featured, image } },
    }
  }

  beforeAll(async () => {
    site = await getDefaultSite()
    article = withImage((await getEntry('article', 'mock-article-1'))!)
    modified = withImage((await getEntry('article', 'mock-article-with-modified'))!)
  })

  test('that it has the article type', async () => {
    expect(await render(article)).toContain('property="og:type" content="article"')
  })

  test('that it contains the published time', async () => {
    expect(await render(article)).toContain(
      `property="article:published_time" content="${article.data.published.toISOString()}"`
    )
  })

  test('that modified falls back to published', async () => {
    expect(await render(article)).toContain(
      `property="article:modified_time" content="${article.data.published.toISOString()}"`
    )
  })

  test('that it contains the modified time when set', async () => {
    expect(await render(modified)).toContain(
      `property="article:modified_time" content="${modified.data.modified?.toISOString()}"`
    )
  })

  test('that it contains the author url', async () => {
    expect(await render(article)).toContain(
      `property="article:author" content="${buildUrl(`/author/${article.data.author.id}`)}"`
    )
  })

  test('that it contains the section', async () => {
    expect(await render(article)).toContain(
      `property="article:section" content="${article.data.category}"`
    )
  })

  test('that it contains a tag for each tag', async () => {
    const html = await render(article)

    article.data.tags.forEach((tag: string) => {
      expect(html).toContain(`property="article:tag" content="${tag}"`)
    })
  })
})
