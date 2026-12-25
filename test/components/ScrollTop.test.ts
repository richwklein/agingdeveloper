import ScrollTop from '@components/ScrollTop.astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, test } from 'vitest'

describe('scrollTop', () => {
  const render = async () => {
    const container = await AstroContainer.create()
    return await container.renderToString(ScrollTop)
  }

  test('renders a scroll-top element wrapping a link to the top', async () => {
    const html = await render()

    expect(html).toContain('<scroll-top')
    expect(html).toContain('<a href="#top"')
    expect(html).toContain('Scroll to Top')
  })

  test('reveals the link with the scroll-driven utility rather than opacity-0', async () => {
    const html = await render()

    expect(html).toContain('scroll-reveal')
    expect(html).not.toContain('opacity-0')
  })

  test('renders the sentinel used by the observer fallback', async () => {
    const html = await render()

    expect(html).toMatch(/<div[^>]*data-scroll-sentinel[^>]*aria-hidden="true"/)
  })
})
