import ArticleList from '@components/ArticleList.astro'
import { getArticles } from '@utils/article'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import type { CollectionEntry } from 'astro:content'
import { beforeAll, describe, expect, test } from 'vitest'

describe('articleList', () => {
  type RenderOptions = { articles?: CollectionEntry<'article'>[]; className?: string }

  let articles: CollectionEntry<'article'>[]
  let list: string

  beforeAll(async () => {
    articles = await getArticles(2)
    list = await render()
  })

  const render = async ({ articles: items = articles, className }: RenderOptions = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(ArticleList, {
      props: {
        title: 'Popular',
        icon: 'bi:fire',
        articles: items,
        class: className,
      },
    })
  }

  test('that it labels the section with a heading id derived from the title', async () => {
    expect(list).toContain('aria-labelledby="popular-articles"')
    expect(list).toContain('id="popular-articles"')
  })

  test('that it renders the icon', async () => {
    expect(list).toContain('<svg')
  })

  test('that it links each article', async () => {
    for (const article of articles) {
      expect(list).toContain(`href="/article/${article.id}"`)
      expect(list).toContain(article.data.title)
    }
  })

  test('that it renders nothing when there are no articles', async () => {
    const result = await render({ articles: [] })
    expect(result).not.toContain('<aside')
  })

  test('that class is set', async () => {
    const result = await render({ className: 'test-class' })
    expect(result).toContain('test-class')
  })
})
