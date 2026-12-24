import { render } from 'astro:content'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import FeedArticle from '../fixtures/feed-article.mdx'

const { mockGetArticles, mockGetDefaultSite, mockGetImage } = vi.hoisted(() => {
  return {
    mockGetArticles: vi.fn(),
    mockGetDefaultSite: vi.fn(),
    mockGetImage: vi.fn(
      async ({ src, format }: { src: string | { src: string }; format?: string }) => {
        const imageSrc = typeof src === 'string' ? src : src.src
        const mockSrc = `/_mock/${imageSrc.replace(/^\.?\//, '')}`
        if (!format) {
          return { src: mockSrc }
        }
        return { src: `${mockSrc}${mockSrc.includes('?') ? '&' : '?'}fm=${format}` }
      }
    ),
  }
})

vi.mock('@utils/article', () => ({
  getArticles: mockGetArticles,
}))

vi.mock('@utils/site', () => ({
  getDefaultSite: mockGetDefaultSite,
}))

vi.mock('astro:assets', () => ({
  getImage: mockGetImage,
}))

import { feedInfo, getFeed, renderAtom } from '@utils/feed'

describe('getFeed', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(render).mockResolvedValue({ Content: FeedArticle } as any)

    mockGetDefaultSite.mockResolvedValue({
      id: 'mock-site-1',
      collection: 'site',
      data: {
        title: 'Mock Feed Title',
        tagline: 'Mock Feed Tagline',
        category: 'mock-category-1',
        origin: 'https://feed.example.com',
        avatar: { src: './site-avatar.jpg' },
        icon: { src: './site-icon.jpg' },
      },
    })

    mockGetArticles.mockResolvedValue([
      {
        id: 'mock-feed-article',
        data: {
          title: 'Mock Feed Article',
          description: 'Mock feed description',
          published: new Date('2026-04-10'),
          author: { id: 'mock-author-1' },
          featured: {
            image: { src: '/_astro/featured-image.jpg' },
            author: {
              name: 'Jane Photographer',
              url: 'https://images.example.com/jane',
            },
            site: {
              name: 'Example Photos',
              url: 'https://images.example.com',
            },
          },
        },
      },
    ])
  })

  test('prepends the description and featured image block to feed content', async () => {
    const feed = await getFeed()
    const json = JSON.parse(feed.json1())
    const item = json.items[0]

    expect(item.content_html).toContain('<p>Mock feed description</p>')
    expect(item.content_html).toContain('<img')
    expect(item.content_html).toContain(
      'src="https://feed.example.com/_mock/_astro/featured-image.jpg"'
    )
    expect(item.content_html).toContain('alt="Jane Photographer"')
    expect(item.content_html).toContain('Image by')
    expect(item.content_html).toContain('href="https://images.example.com/jane"')
    expect(item.content_html).toContain('>Example Photos<')
    expect(item.content_html).toContain('<p>Intro paragraph.</p>')

    const descriptionIndex = item.content_html.indexOf('<p>Mock feed description</p>')
    const imageIndex = item.content_html.indexOf(
      'src="https://feed.example.com/_mock/_astro/featured-image.jpg"'
    )
    const bodyIndex = item.content_html.indexOf('<p>Intro paragraph.</p>')

    expect(descriptionIndex).toBeGreaterThanOrEqual(0)
    expect(imageIndex).toBeGreaterThan(descriptionIndex)
    expect(imageIndex).toBeGreaterThanOrEqual(0)
    expect(bodyIndex).toBeGreaterThan(imageIndex)
  })

  test('renders mdx components, highlighted code, and absolute anchors without page-only markup', async () => {
    const feed = await getFeed()
    const content: string = JSON.parse(feed.json1()).items[0].content_html

    expect(render).toHaveBeenCalledWith(expect.objectContaining({ id: 'mock-feed-article' }))
    expect(content).toContain('<div><p>Heads up</p></div>')
    expect(content).not.toContain('<Alert')
    expect(content).toMatch(/<pre style="[^"]*background-color:/)
    expect(content).toMatch(/<span style="color:/)
    expect(content).toContain('href="https://feed.example.com/article/mock-feed-article#section"')
    expect(content).not.toContain('class=')
    expect(content).not.toContain('data-')
    expect(content).not.toContain('role=')
    expect(content).not.toContain('target=')
    expect(content).not.toContain('<svg')
    expect(content).not.toContain('srcset')
  })

  test('sets the JSON feed_url from the feed links', async () => {
    const feed = await getFeed()

    expect(JSON.parse(feed.json1()).feed_url).toBe('https://feed.example.com/feed.json')
  })

  test('replaces iframe embeds with links to the video', async () => {
    const feed = await getFeed()
    const content: string = JSON.parse(feed.json1()).items[0].content_html

    expect(content).not.toContain('<iframe')
    expect(content).toContain(
      '<a href="https://www.youtube.com/watch?v=InULYfJHKI0">Sing Gently</a>'
    )
  })

  test('includes the LLM disclaimer between the featured image and body when enhanced', async () => {
    const [article] = await mockGetArticles()
    mockGetArticles.mockResolvedValue([{ ...article, data: { ...article.data, enhanced: true } }])

    const feed = await getFeed()
    const content: string = JSON.parse(feed.json1()).items[0].content_html

    const imageIndex = content.indexOf('featured-image.jpg')
    const disclaimerIndex = content.indexOf('Disclaimer:')
    const bodyIndex = content.indexOf('<p>Intro paragraph.</p>')
    expect(disclaimerIndex).toBeGreaterThan(imageIndex)
    expect(bodyIndex).toBeGreaterThan(disclaimerIndex)
  })

  test('omits the LLM disclaimer when the article is not enhanced', async () => {
    const feed = await getFeed()
    const content: string = JSON.parse(feed.json1()).items[0].content_html

    expect(content).not.toContain('Disclaimer:')
  })

  test('keeps inline markdown links and images absolute in feed content', async () => {
    const feed = await getFeed()
    const json = JSON.parse(feed.json1())
    const item = json.items[0]

    expect(item.content_html).toContain('src="https://feed.example.com/_astro/inline-image.jpg"')
    expect(item.content_html).toContain('href="https://feed.example.com/about"')
    expect(item.image).toBe('https://feed.example.com/_mock/_astro/featured-image.jpg?fm=jpg')
    expect(item.author.name).toBe('Mock Name 1')
  })

  test('serves the enclosure as a JPEG at a different URL than the inline image', async () => {
    const feed = await getFeed()
    const enclosureUrl = 'https://feed.example.com/_mock/_astro/featured-image.jpg?fm=jpg'

    const rssEnclosure = feed.rss2().match(/<enclosure[^>]*>/)?.[0] ?? ''
    const atomEnclosure = renderAtom(feed).match(/<link rel="enclosure"[^>]*>/)?.[0] ?? ''
    expect(rssEnclosure).toContain(`url="${enclosureUrl}"`)
    expect(rssEnclosure).toContain('type="image/jpeg"')
    expect(atomEnclosure).toContain(`href="${enclosureUrl}"`)
    expect(atomEnclosure).toContain('type="image/jpeg"')

    const content = JSON.parse(feed.json1()).items[0].content_html
    expect(content).not.toContain(`src="${enclosureUrl}"`)
  })

  test('preserves query strings in feed image URLs while keeping MIME type accurate', async () => {
    mockGetArticles.mockResolvedValue([
      {
        id: 'mock-feed-article-query',
        data: {
          title: 'Mock Feed Article Query',
          description: 'Mock feed description with query image',
          published: new Date('2026-04-11'),
          author: { id: 'mock-author-1' },
          featured: {
            image: { src: '/_astro/featured-image.jpg?v=123' },
            author: {
              name: 'Jane Photographer',
              url: 'https://images.example.com/jane',
            },
            site: {
              name: 'Example Photos',
              url: 'https://images.example.com',
            },
          },
        },
      },
    ])

    const feed = await getFeed()
    const json = JSON.parse(feed.json1())
    const item = json.items[0]

    expect(item.image).toBe('https://feed.example.com/_mock/_astro/featured-image.jpg?v=123&fm=jpg')

    const escapedUrl = 'https://feed.example.com/_mock/_astro/featured-image.jpg?v=123&amp;fm=jpg'
    const rssEnclosure = feed.rss2().match(/<enclosure[^>]*>/)?.[0] ?? ''
    const atomEnclosure = renderAtom(feed).match(/<link rel="enclosure"[^>]*>/)?.[0] ?? ''
    expect(rssEnclosure).toContain(`url="${escapedUrl}"`)
    expect(rssEnclosure).toContain('type="image/jpeg"')
    expect(atomEnclosure).toContain(`href="${escapedUrl}"`)
    expect(atomEnclosure).toContain('type="image/jpeg"')
    expect(item.content_html).toContain(
      'src="https://feed.example.com/_astro/inline-image.jpg?v=999"'
    )
  })
})

describe('feedInfo', () => {
  test('should have required feed properties', () => {
    expect(feedInfo).toHaveLength(3)
    feedInfo.forEach((info) => {
      expect(info).toHaveProperty('id')
      expect(info).toHaveProperty('type')
      expect(info).toHaveProperty('path')
    })
  })

  test('should include rss, atom, and feed ids', () => {
    const ids = feedInfo.map((f) => f.id)
    expect(ids).toContain('rss')
    expect(ids).toContain('atom')
    expect(ids).toContain('json')
  })
})
