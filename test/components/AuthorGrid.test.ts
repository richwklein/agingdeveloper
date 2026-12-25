import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import type { CollectionEntry } from 'astro:content'
import { getCollection } from 'astro:content'
import { beforeAll, describe, expect, test, vi } from 'vitest'

vi.mock('@utils/image', () => ({
  createBlurDataUrl: vi.fn(async () => null),
}))

import AuthorGrid from '@components/AuthorGrid.astro'

describe('authorGrid', () => {
  let authors: CollectionEntry<'author'>[]

  beforeAll(async () => {
    authors = await getCollection('author')
  })

  const render = async (className?: string) => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(AuthorGrid, {
      props: { authors, class: className },
    })
    return html
  }

  test('that it renders an item for each author', async () => {
    const html = await render()

    expect(html.match(/<li>/g)).toHaveLength(authors.length)
    authors.forEach((author) => {
      expect(html).toContain(`href="/author/${author.id}"`)
    })
  })

  test('that class is set', async () => {
    const html = await render('test-class')

    expect(html).toContain('test-class')
  })
})
