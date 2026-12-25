// @vitest-environment happy-dom
import { defineScrollTop } from '@utils/scrollTop'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

describe('scrollTop element', () => {
  let observe: ReturnType<typeof vi.fn>
  let disconnect: ReturnType<typeof vi.fn>
  let callback: IntersectionObserverCallback
  let observerCount: number

  const mount = () => {
    const el = document.createElement('scroll-top')
    el.innerHTML = '<a href="#top">top</a><div data-scroll-sentinel></div>'
    document.body.append(el)
    return el
  }

  const stubSupports = (supported: boolean) => {
    vi.stubGlobal('CSS', { supports: () => supported })
  }

  const stubMotion = (reduced: boolean) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: reduced }) as never
  }

  beforeEach(() => {
    observerCount = 0
    observe = vi.fn()
    disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: IntersectionObserverCallback) {
          callback = cb
          observerCount++
        }
        observe = observe
        disconnect = disconnect
      }
    )
    window.scrollTo = vi.fn() as never
    stubSupports(true)
    stubMotion(false)
    defineScrollTop()
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  test('smooth scrolls to the top and prevents navigation', () => {
    mount()
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    document.querySelector('a')?.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  test('jumps instantly under reduced motion', () => {
    stubMotion(true)
    mount()
    document.querySelector('a')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  test('does not observe when scroll timelines are supported', () => {
    mount()

    expect(observerCount).toBe(0)
  })

  test('observes the sentinel and toggles data-revealed when unsupported', () => {
    stubSupports(false)
    const el = mount()

    expect(observe).toHaveBeenCalledWith(el.querySelector('[data-scroll-sentinel]'))

    callback([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver)
    expect(el.hasAttribute('data-revealed')).toBe(true)

    callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)
    expect(el.hasAttribute('data-revealed')).toBe(false)
  })

  test('does not observe when unsupported and the sentinel is missing', () => {
    stubSupports(false)
    const el = document.createElement('scroll-top')
    el.innerHTML = '<a href="#top">top</a>'
    document.body.append(el)

    expect(observerCount).toBe(0)
  })

  test('disconnects the observer on removal', () => {
    stubSupports(false)
    mount().remove()

    expect(disconnect).toHaveBeenCalled()
  })
})
