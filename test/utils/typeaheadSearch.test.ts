// @vitest-environment happy-dom
import { defineTypeaheadSearch, type TypeaheadSearchElement } from '@utils/typeaheadSearch'
import Fuse from 'fuse.js'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const list = [
  {
    pathname: '/article/alpha',
    frontmatter: { title: 'Alpha rocket', description: 'about rockets', category: 'a', tags: [] },
  },
  {
    pathname: '/article/beta',
    frontmatter: { title: 'Alpha bridge', description: 'about bridges', category: 'a', tags: [] },
  },
]
const keys = ['frontmatter.title', 'frontmatter.description']

vi.mock('@utils/searchTypes', () => ({
  searchKeys: ['frontmatter.title', 'frontmatter.description'],
}))

describe('typeahead search element', () => {
  let el: TypeaheadSearchElement
  let input: HTMLInputElement
  let ul: HTMLUListElement
  let status: HTMLElement
  let fetchMock: ReturnType<typeof vi.fn>

  const isOpen = () => ul.dataset.open === 'true'

  const mount = () => {
    document.body.innerHTML = '<button id="outside">outside</button>'
    el = document.createElement('typeahead-search') as TypeaheadSearchElement
    el.innerHTML = `
      <input data-search-input type="search" />
      <ul data-search-result popover="manual"></ul>
      <p data-search-status></p>`
    document.body.append(el)
    input = el.querySelector('input') as HTMLInputElement
    ul = el.querySelector('ul') as HTMLUListElement
    status = el.querySelector('p') as HTMLElement
    ul.showPopover = vi.fn(() => {
      ul.dataset.open = 'true'
    })
    ul.hidePopover = vi.fn(() => {
      ul.dataset.open = 'false'
    })
    const matches = ul.matches.bind(ul)
    ul.matches = ((selector: string) =>
      selector === ':popover-open' ? isOpen() : matches(selector)) as typeof ul.matches
  }

  const type = async (value: string) => {
    input.value = value
    input.dispatchEvent(new Event('input'))
    await vi.waitFor(() => expect(status.textContent).not.toBe(''))
  }

  const key = (target: Element, name: string, shiftKey = false) => {
    const event = new KeyboardEvent('keydown', {
      key: name,
      shiftKey,
      bubbles: true,
      cancelable: true,
    })
    target.dispatchEvent(event)
    return event
  }

  beforeEach(() => {
    const index = Fuse.createIndex(keys, list)
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ index: index.toJSON(), list }),
    })
    vi.stubGlobal('fetch', fetchMock)
    defineTypeaheadSearch()
    mount()
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  test('shows rendered results and announces the count', async () => {
    await type('alpha')

    expect(ul.showPopover).toHaveBeenCalled()
    expect(ul.querySelectorAll('a')).toHaveLength(2)
    expect(status.textContent).toBe('2 results')
  })

  test('hides the list and announces no results when nothing matches', async () => {
    await type('alpha')
    await type('zzzzzzzz')

    expect(ul.hidePopover).toHaveBeenCalled()
    expect(ul.children).toHaveLength(0)
    expect(status.textContent).toBe('No results')
  })

  test('hides the list and clears the status for an empty query', async () => {
    await type('alpha')
    input.value = ''
    input.dispatchEvent(new Event('input'))
    await vi.waitFor(() => expect(status.textContent).toBe(''))

    expect(isOpen()).toBe(false)
  })

  test('hides on focusout to outside and stays open for focus inside', async () => {
    await type('alpha')
    const link = ul.querySelector('a') as HTMLAnchorElement

    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: link }))
    expect(isOpen()).toBe(true)

    link.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: input }))
    expect(isOpen()).toBe(true)

    input.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.getElementById('outside'),
      })
    )
    expect(isOpen()).toBe(false)
  })

  test('hides on focusout with no related target', async () => {
    await type('alpha')
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))

    expect(isOpen()).toBe(false)
  })

  test('arrow keys move focus between the input and results', async () => {
    await type('alpha')
    const [first, second] = Array.from(ul.querySelectorAll('a'))

    key(input, 'ArrowDown')
    expect(document.activeElement).toBe(first)

    key(first, 'ArrowDown')
    expect(document.activeElement).toBe(second)

    key(second, 'ArrowUp')
    expect(document.activeElement).toBe(first)

    key(first, 'ArrowUp')
    expect(document.activeElement).toBe(input)
  })

  test('first Escape closes the list and refocuses the input from a result', async () => {
    await type('alpha')
    const first = ul.querySelector('a') as HTMLAnchorElement
    first.focus()

    const event = key(first, 'Escape')

    expect(event.defaultPrevented).toBe(true)
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(input)
  })

  test('returning focus to the input on Escape does not reopen the list', async () => {
    await type('alpha')
    const first = ul.querySelector('a') as HTMLAnchorElement
    first.focus()
    vi.mocked(ul.showPopover).mockClear()

    key(first, 'Escape')
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(ul.showPopover).not.toHaveBeenCalled()
    expect(isOpen()).toBe(false)
  })

  test('tab steps from the input through results and shift+tab steps back', async () => {
    await type('alpha')
    const [first, second] = Array.from(ul.querySelectorAll('a'))

    expect(key(input, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(first)

    expect(key(first, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(second)

    expect(key(second, 'Tab').defaultPrevented).toBe(false)

    expect(key(second, 'Tab', true).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(first)

    expect(key(first, 'Tab', true).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
  })

  test('tab from the input is left to the browser when the list is closed', () => {
    expect(key(input, 'Tab').defaultPrevented).toBe(false)
  })

  test('escape with the list closed is left to the browser', () => {
    const event = key(input, 'Escape')

    expect(event.defaultPrevented).toBe(false)
  })

  test('a failed fetch resets the cached index promise', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 })

    await expect(el.loadFuse()).rejects.toThrow('500')
    expect(el.fusePromise).toBeUndefined()
  })

  test('announces a single result in the singular', async () => {
    await type('rocket')

    expect(status.textContent).toBe('1 result')
  })

  test('focusing the input reruns the search and reopens the list', async () => {
    await type('alpha')
    ul.hidePopover()
    vi.mocked(ul.showPopover).mockClear()

    input.dispatchEvent(new FocusEvent('focus'))
    await vi.waitFor(() => expect(ul.showPopover).toHaveBeenCalled())

    expect(isOpen()).toBe(true)
  })

  test('mousedown on the results keeps focus in the input', () => {
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    ul.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
  })

  test('arrow down from the input opens a closed list on the first result', async () => {
    await type('alpha')
    ul.hidePopover()

    const event = key(input, 'ArrowDown')

    expect(event.defaultPrevented).toBe(true)
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(ul.querySelector('a'))
  })

  test('arrow down on the last result stays put without scrolling the page', async () => {
    await type('alpha')
    const last = Array.from(ul.querySelectorAll('a')).at(-1) as HTMLAnchorElement
    last.focus()

    const event = key(last, 'ArrowDown')

    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(last)
  })

  test('escape from the input closes the list without moving focus', async () => {
    await type('alpha')
    input.focus()

    const event = key(input, 'Escape')

    expect(event.defaultPrevented).toBe(true)
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(input)
  })

  test('other keys are left to the browser', async () => {
    await type('alpha')

    expect(key(input, 'a').defaultPrevented).toBe(false)
  })

  test('navigation keys outside the input and results are ignored', async () => {
    await type('alpha')

    expect(key(status, 'ArrowDown').defaultPrevented).toBe(false)
  })

  test('search does nothing without an input and results list', async () => {
    const bare = document.createElement('typeahead-search') as TypeaheadSearchElement
    document.body.append(bare)

    await bare.search()

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('removes listeners on disconnect', async () => {
    el.remove()
    input.value = 'alpha'
    input.dispatchEvent(new Event('input'))
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
