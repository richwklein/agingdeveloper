import TagGrid from '@components/TagGrid.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, test } from 'vitest'

describe('tagGrid', () => {
  const tags = new Map([
    ['alpha', 3],
    ['beta', 1],
  ])

  const render = async (props: Record<string, unknown> = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(TagGrid, {
      props: { tags, total: 3, ...props },
    })
  }

  test('that it renders a link for each entry', async () => {
    const html = await render()

    expect(html.match(/<li>/g)).toHaveLength(2)
    expect(html).toContain('href="/tag/alpha"')
    expect(html).toContain('href="/tag/beta"')
  })

  test('that categories use the category path', async () => {
    const html = await render({ isCategory: true })

    expect(html).toContain('href="/category/alpha"')
    expect(html).not.toContain('href="/tag/')
  })

  test('that class is set', async () => {
    expect(await render({ class: 'test-class' })).toContain('test-class')
  })
})
