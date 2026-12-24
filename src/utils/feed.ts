import { getContainerRenderer as getMdxRenderer } from '@astrojs/mdx/container-renderer'
import Alert from '@components/Alert.astro'
import FeedFeaturedImage from '@components/FeedFeaturedImage.astro'
import FeedImageMdx from '@components/FeedImageMdx.astro'
import LLMDisclaimer from '@components/LLMDisclaimer.astro'
import type { ImageMetadata, ImageOutputFormat } from 'astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { getImage } from 'astro:assets'
import { loadRenderers } from 'astro:container'
import { type CollectionEntry, getCollection, render } from 'astro:content'
import { Feed } from 'feed'
import sanitizeHtml from 'sanitize-html'

import { getArticles } from './article'
import { buildUrl } from './misc'
import { getDefaultSite } from './site'

const feedComponents = { img: FeedImageMdx, Alert }
const enclosureFormat: ImageOutputFormat = 'jpg'
const enclosureType = 'image/jpeg'

/**
 * Information about the various feeds the site supports
 */
export const feedInfo = [
  { id: 'rss', type: 'application/xml', path: '/rss.xml' },
  { id: 'atom', type: 'application/atom+xml', path: '/atom.xml' },
  { id: 'json', type: 'application/json', path: '/feed.json' },
]

/**
 * Function for constructing a feed object to then render.
 *
 * @returns the feed object
 */
export const getFeed = async (): Promise<Feed> => {
  const site = await getDefaultSite()
  const authors = await getCollection('author')
  const articles = await getArticles()

  const container = await AstroContainer.create({
    renderers: await loadRenderers([getMdxRenderer()]),
  })

  const feed: Feed = new Feed({
    title: site.data.title,
    description: site.data.tagline,
    id: buildUrl('', site.data.origin).href,
    link: buildUrl('', site.data.origin).href,
    image: await getAbsoluteImageSrc(site.data.avatar, site.data.origin),
    favicon: await getAbsoluteImageSrc(site.data.icon, site.data.origin),
    feedLinks: Object.fromEntries(
      feedInfo.map(({ id, path }) => [id, buildUrl(path, site.data.origin).href])
    ),
    copyright: new Date().toISOString(),
  })

  feed.addCategory(site.data.category)

  // add the authors as contributors
  authors.map(({ id, data: { name, email } }: CollectionEntry<'author'>) => {
    return feed.addContributor({
      name: name,
      email: email,
      link: buildUrl(`/author/${id}`, site.data.origin).href,
    })
  })

  // add an item for each article
  for (const article of articles) {
    const author = authors.filter(
      (author: CollectionEntry<'author'>) => author.id == article.data.author.id
    )[0]

    const articleUrl = buildUrl(`/article/${article.id}`, site.data.origin).href
    // Feedly hides inline images whose URL matches the enclosure, so inline uses a separate URL.
    const enclosureUrl = await getAbsoluteImageSrc(
      article.data.featured.image,
      site.data.origin,
      enclosureFormat
    )
    const featuredImageHtml = await container.renderToString(FeedFeaturedImage, {
      props: {
        featured: article.data.featured,
        imageUrl: await getAbsoluteImageSrc(article.data.featured.image, site.data.origin),
      },
    })
    const descriptionHtml = `<p>${escapeHtml(article.data.description)}</p>`
    const disclaimerHtml = article.data.enhanced
      ? await container.renderToString(LLMDisclaimer)
      : ''
    const { Content } = await render(article)
    const bodyHtml = await container.renderToString(Content, {
      props: { components: feedComponents },
    })

    feed.addItem({
      title: article.data.title,
      id: articleUrl,
      link: articleUrl,
      description: article.data.description,
      date: article.data.modified || article.data.published,
      published: article.data.published,
      author: [
        {
          name: author.data.name,
          email: author.data.email,
          link: buildUrl(`/author/${author.id}`, site.data.origin).href,
        },
      ],
      image: {
        url: enclosureUrl,
        type: enclosureType,
      },
      content: absolutizeContent(
        descriptionHtml + featuredImageHtml + disclaimerHtml + bodyHtml,
        articleUrl
      ),
    })
  }

  return feed
}

/**
 * Render the feed as an Atom document with accurate enclosure types.
 *
 * @param feed - The feed to render.
 * @returns the Atom document.
 */
export const renderAtom = (feed: Feed): string => {
  // feed derives Atom enclosure types from the URL extension and ignores the item's image type.
  return feed.atom1().replace(/(<link rel="enclosure"[^>]*? type=")[^"]*/g, `$1${enclosureType}`)
}

/**
 * Escape HTML content for text nodes.
 *
 * @param unsafe - The unsafe string to escape.
 * @returns The escaped string.
 */
const escapeHtml = (unsafe: string): string => {
  return unsafe.replace(/[<>&]/g, (char: string) => {
    switch (char) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      default:
        return char
    }
  })
}

/**
 * Sanitize rendered article HTML for feed readers and make its links and images absolute.
 *
 * @param html - The rendered HTML.
 * @param baseUrl - The URL that relative references resolve against.
 * @returns The sanitized HTML.
 */
const absolutizeContent = (html: string, baseUrl: string): string => {
  const absolutize = (tagName: string, attribs: sanitizeHtml.Attributes, name: 'href' | 'src') => ({
    tagName,
    attribs: attribs[name]
      ? { ...attribs, [name]: buildUrl(attribs[name], baseUrl).href }
      : attribs,
  })

  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name'],
      pre: ['style'],
      code: ['style'],
      span: ['style'],
    },
    allowedStyles: {
      '*': {
        color: [/^#[0-9a-f]{3,8}$/i],
        'background-color': [/^#[0-9a-f]{3,8}$/i],
        'font-style': [/^(italic|normal)$/],
        'font-weight': [/^(bold|normal|\d{3})$/],
      },
    },
    transformTags: {
      a: (tagName, attribs) => absolutize(tagName, attribs, 'href'),
      img: (tagName, attribs) => absolutize(tagName, attribs, 'src'),
      // Most feed readers strip iframes, so embeds become links to their source.
      iframe: (_, attribs): sanitizeHtml.Tag => {
        const href = attribs.src ? toWatchUrl(buildUrl(attribs.src, baseUrl).href) : ''
        return {
          tagName: 'a',
          attribs: href ? { href } : {},
          text: attribs.title || href,
        }
      },
    },
  })
}

/**
 * Convert a YouTube embed URL to its watch page URL.
 *
 * @param url - The absolute embed URL.
 * @returns The watch URL, or the original URL when it isn't a YouTube embed.
 */
const toWatchUrl = (url: string): string => {
  const match = url.match(/^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)
  return match ? `https://www.youtube.com/watch?v=${match[1]}` : url
}

/**
 * Get the absolute src of the image service's copy of the given image.
 *
 * @param image - The image metadata to resolve.
 * @param origin - The site origin.
 * @param format - The output format, or the service's negotiated format when omitted.
 * @returns The absolute url of the image service's copy.
 */
const getAbsoluteImageSrc = async (
  image: ImageMetadata,
  origin: string,
  format?: ImageOutputFormat
): Promise<string> => {
  const result = await getImage({ src: image, format, layout: 'none' })
  return buildUrl(result.src, origin).href
}
