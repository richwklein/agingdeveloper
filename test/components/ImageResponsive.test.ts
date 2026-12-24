import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const { mockCreateBlurDataUrl } = vi.hoisted(() => ({
  mockCreateBlurDataUrl: vi.fn(),
}))

vi.mock('@utils/image', () => ({
  createBlurDataUrl: mockCreateBlurDataUrl,
}))

import ImageResponsive from '@components/ImageResponsive.astro'

describe('imageResponsive', () => {
  const image = {
    src: '/_astro/mock-image.jpg',
    width: 1200,
    height: 800,
    format: 'jpg',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const render = async (props: Record<string, unknown> = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ImageResponsive, {
      props: {
        image,
        alt: 'Mock image',
        width: 640,
        ...props,
      },
    })
  }

  test('adds placeholder styles when blur data URL is available', async () => {
    mockCreateBlurDataUrl.mockResolvedValue('data:image/jpeg;base64,abc123')

    const html = await render()

    expect(mockCreateBlurDataUrl).toHaveBeenCalledWith(image)
    expect(html).toContain('background-image:url(&quot;data:image/jpeg;base64,abc123&quot;)')
    expect(html).toContain('color:transparent')
    expect(html).not.toContain('onload=')
    expect(html).not.toContain('onerror=')
    expect(html).not.toContain('removeProperty')
  })

  test('omits placeholder styles when no blur data URL is available', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render()

    expect(mockCreateBlurDataUrl).toHaveBeenCalledWith(image)
    expect(html).not.toContain('background-image:url(')
    expect(html).not.toContain('color:transparent')
    expect(html).not.toContain('onload=')
    expect(html).not.toContain('onerror=')
    expect(html).not.toContain('removeProperty')
  })

  test('marks images with a placeholder so the client script can clear it', async () => {
    mockCreateBlurDataUrl.mockResolvedValue('data:image/jpeg;base64,abc123')

    const html = await render()

    expect(html).toMatch(/<img[^>]*\sdata-placeholder[\s=>]/)
  })

  test('does not mark images without a placeholder', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render()

    expect(html).not.toContain('data-placeholder')
  })

  test('adds the view transition name and class when a transition is set', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render({ transition: { name: 'article-x', class: 'article-image' } })

    expect(html).toContain('view-transition-name:article-x')
    expect(html).toContain('view-transition-class:article-image')
  })

  test('adds only the view transition name when no class is given', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render({ transition: { name: 'article-x' } })

    expect(html).toContain('view-transition-name:article-x')
    expect(html).not.toContain('view-transition-class')
  })

  test('keeps the placeholder styles alongside the transition', async () => {
    mockCreateBlurDataUrl.mockResolvedValue('data:image/jpeg;base64,abc123')

    const html = await render({ transition: { name: 'article-x' } })

    expect(html).toContain('color:transparent')
    expect(html).toContain('view-transition-name:article-x')
  })

  test('omits view transition styles without a transition', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render()

    expect(html).not.toContain('view-transition')
  })

  test('requests a quality of 60 by default', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render()

    expect(html).toMatch(/src="[^"]*[?&](amp;)?q=60\b/)
  })

  test('requests the given quality when one is set', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render({ quality: 80 })

    expect(html).toMatch(/src="[^"]*[?&](amp;)?q=80\b/)
  })

  test('renders an eager, high priority image when priority is set', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render({ priority: true })

    expect(html).toContain('loading="eager"')
    expect(html).toContain('fetchpriority="high"')
  })

  test('renders a lazy, low priority image by default', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render()

    expect(html).toContain('loading="lazy"')
    expect(html).toContain('fetchpriority="low"')
  })

  test('renders 1x and 2x candidates for a fixed layout', async () => {
    mockCreateBlurDataUrl.mockResolvedValue(null)

    const html = await render({ width: 80, layout: 'fixed' })

    expect(html).toMatch(/srcset="[^"]*\b80w\b[^"]*\b160w\b|srcset="[^"]*\s1x[^"]*\s2x/)
    expect(html).toContain('sizes="80px"')
  })
})
