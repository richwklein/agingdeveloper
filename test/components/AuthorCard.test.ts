import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import type { CollectionEntry } from 'astro:content'
import { beforeAll, describe, expect, test, vi } from 'vitest'

vi.mock('@utils/image', () => ({
  createBlurDataUrl: vi.fn(async () => null),
}))

import AuthorCard from '@components/AuthorCard.astro'
import { getDefaultAuthor } from '@utils/author'

describe('authorCard', () => {
  let author: CollectionEntry<'author'>
  let card: string

  const render = async (className?: string) => {
    const container = await AstroContainer.create()
    return await container.renderToString(AuthorCard, {
      props: { author, class: className },
    })
  }

  beforeAll(async () => {
    author = await getDefaultAuthor()
    card = await render()
  })

  test('that it links to the author page', () => {
    expect(card).toContain(`href="/author/${author.id}"`)
  })

  test('that it contains the author name', () => {
    expect(card).toContain(`>${author.data.name}</h4>`)
  })

  test('that it contains the author tagline', () => {
    expect(card).toContain(author.data.tagline)
  })

  test('that class is set', async () => {
    expect(await render('test-class')).toContain('test-class')
  })
})
