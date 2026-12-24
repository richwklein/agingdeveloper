import FeedImageMdx from '@components/FeedImageMdx.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { getImage } from 'astro:assets'
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('astro:assets', () => ({
  getImage: vi.fn(async () => ({ src: '/_astro/optimized.jpg' })),
}))

describe('feedImageMdx', () => {
  const metadata = { src: '/_astro/source.jpg', width: 800, height: 600, format: 'jpg' }

  const renderImage = async (props: Record<string, unknown>) => {
    const container = await AstroContainer.create()
    return await container.renderToString(FeedImageMdx, { props })
  }

  beforeEach(() => {
    vi.mocked(getImage).mockClear()
  })

  test('matches the snapshot', async () => {
    expect(await renderImage({ src: metadata, alt: 'Alt text', title: 'Title' })).toMatchSnapshot()
  })

  test('passes a string src through without optimizing it', async () => {
    const html = await renderImage({ src: 'https://example.com/a.jpg', alt: 'Remote' })

    expect(html).toContain('src="https://example.com/a.jpg"')
    expect(html).toContain('alt="Remote"')
    expect(getImage).not.toHaveBeenCalled()
  })

  test('uses the optimized src and dimensions for image metadata', async () => {
    const html = await renderImage({ src: metadata, alt: 'Local', title: 'Title' })

    expect(getImage).toHaveBeenCalledWith({ src: metadata, layout: 'none' })
    expect(html).toContain('src="/_astro/optimized.jpg"')
    expect(html).toContain('width="800"')
    expect(html).toContain('height="600"')
    expect(html).toContain('title="Title"')
  })

  test('omits srcset, sizes, style, and lazy loading', async () => {
    const html = await renderImage({ src: metadata })

    expect(html).not.toContain('srcset')
    expect(html).not.toContain('sizes')
    expect(html).not.toContain('style')
    expect(html).not.toContain('loading')
  })
})
