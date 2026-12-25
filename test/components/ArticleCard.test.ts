import ArticleCard from '@components/ArticleCard.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { type CollectionEntry, render } from 'astro:content'
import { beforeEach, describe, expect, test, vi } from 'vitest'

describe('articleCard', () => {
  const article = {
    id: '2026-04-26-equal-height-cards',
    collection: 'article',
    data: {
      title: 'Equal height card layout',
      published: new Date('2026-04-26'),
      featured: {
        image: {
          src: '/_astro/article-image.jpg',
          width: 1280,
          height: 720,
          format: 'jpg',
        },
      },
    },
  } as CollectionEntry<'article'>

  type RenderOptions = { className?: string; priority?: boolean }

  const renderCard = async ({ className, priority }: RenderOptions = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ArticleCard, {
      props: {
        article,
        class: className,
        priority,
      },
    })
  }

  beforeEach(() => {
    vi.mocked(render).mockReset()
    vi.mocked(render).mockResolvedValue({
      remarkPluginFrontmatter: {
        excerpt: 'A readable article card excerpt',
      },
    } as any)
  })

  test('renders the article title, date, and excerpt', async () => {
    const html = await renderCard()

    expect(html).toContain('Equal height card layout')
    expect(html).toContain(`datetime="${article.data.published.toISOString()}"`)
    expect(html).toContain('A readable article card excerpt')
  })

  test('links to the article detail page', async () => {
    const html = await renderCard()

    expect(html).toContain(`href="/article/${article.id}"`)
  })

  test('stretches the link to fill the grid cell', async () => {
    const html = await renderCard()

    expect(html).toContain('block h-full')
  })

  test('lays out the card as a full-height column so siblings match height', async () => {
    const html = await renderCard()

    expect(html).toMatch(/<article[^>]*class="[^"]*\bflex\b[^"]*"/)
    expect(html).toMatch(/<article[^>]*class="[^"]*\bh-full\b[^"]*"/)
    expect(html).toMatch(/<article[^>]*class="[^"]*\bflex-col\b[^"]*"/)
  })

  test('switches to a constrained horizontal layout from a 36rem container', async () => {
    const html = await renderCard()

    expect(html).toContain('@container')
    expect(html).toMatch(/<article[^>]*class="[^"]*@xl:flex-row-reverse\b[^"]*"/)
    expect(html).toMatch(/<article[^>]*class="[^"]*@xl:max-h-60\b[^"]*"/)
  })

  test('lets the content region absorb slack so the card paints full height', async () => {
    const html = await renderCard()

    expect(html).toMatch(/<div class="flex-1 px-4 pt-3 pb-2"/)
  })

  test('lazy loads the image at low priority by default', async () => {
    const html = await renderCard()

    expect(html).toContain('loading="lazy"')
    expect(html).toContain('fetchpriority="low"')
  })

  test('keeps the hand-written sizes and emits a srcset', async () => {
    const html = await renderCard()

    expect(html).toContain('(min-width: 1280px) 180px')
    expect(html).toContain('(min-width: 1024px) 484px')
    expect(html).toContain('(min-width: 640px) 180px')
    expect(html).toContain('calc(100vw - 2rem)')
    expect(html).toContain('srcset=')
  })

  test('offers candidates matching the 1x card widths at lg and xl', async () => {
    const html = await renderCard()

    expect(html).toMatch(/\b180w\b/)
    expect(html).toMatch(/\b500w\b/)
  })

  test('marks the image high priority when priority is true', async () => {
    const html = await renderCard({ priority: true })

    expect(html).toContain('fetchpriority="high"')
  })

  test('names the image for the article view transition', async () => {
    const html = await renderCard()

    expect(html).toContain(`view-transition-name:article-${article.id}`)
    expect(html).toContain('view-transition-class:article-image')
  })

  test('adds custom classes when provided', async () => {
    const html = await renderCard({ className: 'test-class' })

    expect(html).toContain('test-class')
  })
})
