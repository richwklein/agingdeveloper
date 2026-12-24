import ArticleGrid from '@components/ArticleGrid.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { type CollectionEntry, render } from 'astro:content'
import { beforeEach, describe, expect, test, vi } from 'vitest'

describe('articleGrid', () => {
  const makeArticle = (n: number) =>
    ({
      id: `2026-04-0${n}-grid-article-${n}`,
      collection: 'article',
      data: {
        title: `Grid article ${n}`,
        published: new Date(`2026-04-0${n}`),
        featured: {
          image: {
            src: `/_astro/article-image-${n}.jpg`,
            width: 1280,
            height: 720,
            format: 'jpg',
          },
        },
      },
    }) as CollectionEntry<'article'>

  const articles = [1, 2, 3].map(makeArticle)

  type RenderOptions = { priority?: boolean }

  const renderGrid = async (props: RenderOptions = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ArticleGrid, {
      props: { articles, ...props },
    })
  }

  const imageTags = (html: string) => html.match(/<img[^>]*>/g) ?? []

  beforeEach(() => {
    vi.mocked(render).mockReset()
    vi.mocked(render).mockResolvedValue({
      remarkPluginFrontmatter: { excerpt: 'A grid card excerpt' },
    } as any)
  })

  test('renders the grid', async () => {
    const html = await renderGrid()

    expect(html).toMatchSnapshot()
  })

  test('gives only the first card priority by default', async () => {
    const images = imageTags(await renderGrid())

    expect(images).toHaveLength(3)
    expect(images[0]).toContain('fetchpriority="high"')
    expect(images[1]).not.toContain('fetchpriority="high"')
    expect(images[2]).not.toContain('fetchpriority="high"')
  })

  test('gives no card priority when priority is false', async () => {
    const html = await renderGrid({ priority: false })

    expect(html).not.toContain('fetchpriority="high"')
  })

  test('eagerly loads the priority card and lazy loads the rest', async () => {
    const images = imageTags(await renderGrid())

    expect(images[0]).toContain('loading="eager"')
    expect(images[1]).toContain('loading="lazy"')
    expect(images[2]).toContain('loading="lazy"')
  })

  test('lazy loads every card when priority is false', async () => {
    const images = imageTags(await renderGrid({ priority: false }))

    expect(images.every((image) => image.includes('loading="lazy"'))).toBe(true)
  })
})
