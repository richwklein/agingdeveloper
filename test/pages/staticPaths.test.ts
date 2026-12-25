import { getStaticPaths as getArticlePaths } from '@pages/article/[id].astro'
import { getStaticPaths as getArchivePaths } from '@pages/article/archive-[page].astro'
import { getStaticPaths as getAuthorPaths } from '@pages/author/[id].astro'
import { getStaticPaths as getCategoryPaths } from '@pages/category/[id].astro'
import { getStaticPaths as getTagPaths } from '@pages/tag/[id].astro'
import slugify from '@sindresorhus/slugify'
import { getArticles } from '@utils/article'
import { getDefaultSite } from '@utils/site'
import { getCategories, getTags } from '@utils/tag'
import { getCollection } from 'astro:content'
import { describe, expect, test, vi } from 'vitest'

describe('static paths', () => {
  test('that tag pages exist for every tag', async () => {
    const site = await getDefaultSite()
    const tags = await getTags()
    const paths = await getTagPaths()

    expect(paths.map((p) => p.params.id)).toEqual(tags.map((tag) => slugify(tag)))
    paths.forEach((path, index) => {
      expect(path.props).toEqual({ tag: tags[index], site })
    })
  })

  test('that category pages exist for every category', async () => {
    const site = await getDefaultSite()
    const categories = await getCategories()
    const paths = await getCategoryPaths()

    expect(paths.map((p) => p.params.id)).toEqual(categories.map((c) => slugify(c)))
    paths.forEach((path, index) => {
      expect(path.props).toEqual({ category: categories[index], site })
    })
  })

  test('that author pages exist for every author', async () => {
    const site = await getDefaultSite()
    const authors = await getCollection('author')
    const paths = await getAuthorPaths()

    expect(paths.map((p) => p.params.id)).toEqual(authors.map((a) => a.id))
    paths.forEach((path, index) => {
      expect(path.props).toEqual({ author: authors[index], site })
    })
  })

  test('that article pages exist for every article', async () => {
    const site = await getDefaultSite()
    const articles = await getArticles()
    const paths = await getArticlePaths()

    expect(paths.map((p) => p.params.id)).toEqual(articles.map((a) => a.id))
    paths.forEach((path, index) => {
      expect(path.props).toEqual({ article: articles[index], site })
    })
  })

  test('that the archive paginates articles by the display limit', async () => {
    const site = await getDefaultSite()
    const articles = await getArticles()
    const paginate = vi.fn(() => 'paginated')

    const result = await getArchivePaths({ paginate })

    expect(result).toBe('paginated')
    expect(paginate).toHaveBeenCalledWith(articles, {
      pageSize: site.data.displayLimit,
      props: { site },
    })
  })
})
