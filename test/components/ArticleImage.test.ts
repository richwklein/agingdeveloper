import ArticleImage from '@components/ArticleImage.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const { mockCreateBlurDataUrl } = vi.hoisted(() => ({
  mockCreateBlurDataUrl: vi.fn(),
}))

vi.mock('@utils/image', () => ({
  createBlurDataUrl: mockCreateBlurDataUrl,
}))

describe('articleImage', () => {
  const image = {
    src: '/_astro/article-image.jpg',
    width: 1280,
    height: 720,
    format: 'jpg',
  }
  const author = { name: 'Jane Photographer', url: 'https://example.com/jane' }
  const site = { name: 'Example Photos', url: 'https://example.com' }

  const render = async (props: Record<string, unknown> = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ArticleImage, {
      props: {
        featured: { image, author, site },
        ...props,
      },
    })
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockCreateBlurDataUrl.mockResolvedValue(null)
  })

  test('renders the image inside the featured container with the author as alt text', async () => {
    const html = await render()

    expect(html).toContain('id="article-featured"')
    expect(html).toContain('<img')
    expect(html).toContain('alt="Jane Photographer"')
  })

  test('falls back to unknown alt text when there is no author', async () => {
    const html = await render({ featured: { image } })

    expect(html).toContain('alt="unknown"')
  })

  test('credits the author and the site in the caption', async () => {
    const html = await render()

    expect(html).toContain('<figcaption>')
    expect(html).toContain('Image by ')
    expect(html).toContain('href="https://example.com/jane"')
    expect(html).toContain(' on ')
    expect(html).toContain('href="https://example.com"')
  })

  test('omits the site credit when there is no site', async () => {
    const html = await render({ featured: { image, author } })

    expect(html).toContain('Image by ')
    expect(html).not.toContain(' on ')
  })

  test('omits the author credit when there is no author', async () => {
    const html = await render({ featured: { image, site } })

    expect(html).not.toContain('Image by ')
    expect(html).toContain(' on ')
  })

  test('omits the caption when there is no author or site', async () => {
    const html = await render({ featured: { image } })

    expect(html).not.toContain('<figcaption')
  })

  test('passes the class through to the wrapper', async () => {
    const html = await render({ class: 'test-class' })

    expect(html).toMatch(/<div[^>]*id="article-featured"[^>]*class="[^"]*test-class/)
  })

  test('passes the transition through to the image', async () => {
    const html = await render({ transition: { name: 'article-x', class: 'article-image' } })

    expect(html).toContain('view-transition-name:article-x')
    expect(html).toContain('view-transition-class:article-image')
  })

  test('emits no transition name without a transition', async () => {
    const html = await render()

    expect(html).not.toContain('view-transition')
  })
})
