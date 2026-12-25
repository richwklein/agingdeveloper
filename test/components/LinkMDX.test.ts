import LinkMDX from '@components/LinkMDX.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, test } from 'vitest'

describe('linkMDX', () => {
  const render = async (href: string) => {
    const container = await AstroContainer.create()
    return await container.renderToString(LinkMDX, {
      props: { href },
      slots: { default: 'Link text' },
    })
  }

  test('that an agingdeveloper.com url is rewritten to an internal link', async () => {
    const html = await render('https://agingdeveloper.com/article/mock')

    expect(html).toContain('data-link="internal"')
    expect(html).toContain('/article/mock')
    expect(html).not.toContain('agingdeveloper.com')
  })

  test.each(['/article/mock', '#section', '?page=2'])('that %s is internal', async (href) => {
    expect(await render(href)).toContain('data-link="internal"')
  })

  test('that a mailto link is marked as other', async () => {
    const html = await render('mailto:someone@example.com')

    expect(html).toContain('data-link="other"')
    expect(html).toContain('href="mailto:someone@example.com"')
  })

  test('that an https link is external', async () => {
    const html = await render('https://example.com/page')

    expect(html).toContain('data-link="external"')
    expect(html).toContain('target="_blank"')
  })

  test('that the slot is rendered', async () => {
    expect(await render('/article/mock')).toContain('Link text')
  })
})
