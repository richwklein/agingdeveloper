import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const { mockCreateBlurDataUrl } = vi.hoisted(() => ({
  mockCreateBlurDataUrl: vi.fn(),
}))

vi.mock('@utils/image', () => ({
  createBlurDataUrl: mockCreateBlurDataUrl,
}))

import ImageMdx from '@components/ImageMdx.astro'

describe('imageMdx', () => {
  const wideImage = {
    src: '/_astro/wide-screenshot.png',
    width: 2376,
    height: 1188,
    format: 'png',
  }

  const narrowImage = {
    src: '/_astro/narrow-diagram.jpg',
    width: 948,
    height: 600,
    format: 'jpg',
  }

  const smallImage = {
    src: '/_astro/small-icon.png',
    width: 608,
    height: 400,
    format: 'png',
  }

  const render = async (props: Record<string, unknown>) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ImageMdx, { props })
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockCreateBlurDataUrl.mockResolvedValue(null)
  })

  test('renders a local image', async () => {
    const html = await render({ src: narrowImage, alt: 'Diagram', title: 'A diagram' })

    expect(html).toMatchSnapshot()
  })

  test('renders local images through the responsive image pipeline', async () => {
    const html = await render({ src: narrowImage, alt: 'Diagram' })

    expect(mockCreateBlurDataUrl).toHaveBeenCalledWith(narrowImage)
    expect(html).toContain('data-astro-image="constrained"')
    expect(html).toContain('srcset="')
  })

  test('passes alt and title through', async () => {
    const html = await render({ src: narrowImage, alt: 'Diagram', title: 'A diagram' })

    expect(html).toContain('alt="Diagram"')
    expect(html).toContain('title="A diagram"')
  })

  test('defaults alt to an empty string when none is given', async () => {
    const html = await render({ src: narrowImage })

    expect(html).toMatch(/\salt(="")?\s/)
  })

  const sizesOf = (html: string) =>
    html
      .match(/sizes="([^"]*)"/)?.[1]
      .replace(/\s+/g, ' ')
      .trim()

  test('caps the width of wide images at the article column width', async () => {
    const html = await render({ src: wideImage, alt: 'Screenshot' })

    expect(html).toContain('width="828"')
    expect(html).not.toMatch(/\b2376w\b/)
    expect(html).toMatch(/\b1656w\b/)
  })

  test('sizes wide images to the article column at each breakpoint', async () => {
    const html = await render({ src: wideImage, alt: 'Screenshot' })

    expect(sizesOf(html)).toBe(
      '(min-width: 1280px) 828px, (min-width: 1024px) 656px, min(828px, 100vw)'
    )
  })

  test('keeps the intrinsic width of images narrower than the column', async () => {
    const html = await render({ src: smallImage, alt: 'Icon' })

    expect(html).toContain('width="608"')
    expect(sizesOf(html)).toBe(
      '(min-width: 1280px) 608px, (min-width: 1024px) 608px, min(608px, 100vw)'
    )
  })

  test('limits mid-size images to the lg column width at lg', async () => {
    const html = await render({ src: narrowImage, alt: 'Diagram' })

    expect(html).toContain('width="828"')
    expect(sizesOf(html)).toBe(
      '(min-width: 1280px) 828px, (min-width: 1024px) 656px, min(828px, 100vw)'
    )
  })

  test('lazy loads at low priority', async () => {
    const html = await render({ src: narrowImage, alt: 'Diagram' })

    expect(html).toContain('loading="lazy"')
    expect(html).toContain('fetchpriority="low"')
  })

  test('adds the blur placeholder when one is available', async () => {
    mockCreateBlurDataUrl.mockResolvedValue('data:image/jpeg;base64,abc123')

    const html = await render({ src: narrowImage, alt: 'Diagram' })

    expect(html).toContain('background-image:url(&quot;data:image/jpeg;base64,abc123&quot;)')
  })

  test('adds the blur placeholder to formats that can be transparent', async () => {
    mockCreateBlurDataUrl.mockResolvedValue('data:image/jpeg;base64,abc123')

    const html = await render({ src: wideImage, alt: 'Screenshot' })

    expect(mockCreateBlurDataUrl).toHaveBeenCalledWith(wideImage)
    expect(html).toContain('background-image:url(')
    expect(html).toContain('data-placeholder')
  })

  test('renders remote images as a plain lazy img', async () => {
    const html = await render({
      src: 'https://example.com/remote.png',
      alt: 'Remote',
      title: 'Remote image',
    })

    expect(mockCreateBlurDataUrl).not.toHaveBeenCalled()
    expect(html).toContain('src="https://example.com/remote.png"')
    expect(html).toContain('alt="Remote"')
    expect(html).toContain('title="Remote image"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('decoding="async"')
    expect(html).not.toContain('srcset="')
  })
})
