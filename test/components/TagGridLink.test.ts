import TagGridLink from '@components/TagGridLink.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, test } from 'vitest'

describe('tagGridLink', () => {
  const render = async (props: Record<string, unknown> = {}) => {
    const container = await AstroContainer.create()
    return await container.renderToString(TagGridLink, {
      props: { name: 'Mock Tag', ...props },
    })
  }

  test('that it links to the tag path', async () => {
    expect(await render()).toContain('href="/tag/mock-tag"')
  })

  test('that it links to the category path for categories', async () => {
    expect(await render({ isCategory: true })).toContain('href="/category/mock-tag"')
  })

  test('that the name is trimmed', async () => {
    expect(await render({ name: '  Mock Tag  ' })).toMatch(/>\s*Mock Tag\s*<\/a>/)
  })

  test('that the weight sets the font class', async () => {
    expect(await render({ weight: 700 })).toContain('font-bold')
  })

  test('that the default weight is light', async () => {
    expect(await render()).toContain('font-light')
  })

  test('that class is set', async () => {
    expect(await render({ class: 'test-class' })).toContain('test-class')
  })
})
