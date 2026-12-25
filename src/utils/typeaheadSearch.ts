import { renderSearchResultItem } from '@utils/searchResult'
import type { SearchableArticle, SearchIndexPayload } from '@utils/searchTypes'
import { searchKeys } from '@utils/searchTypes'
import Fuse from 'fuse.js'

export class TypeaheadSearchElement extends HTMLElement {
  list: HTMLUListElement | null = null
  input: HTMLInputElement | null = null
  status: HTMLElement | null = null
  fusePromise: Promise<Fuse<SearchableArticle>> | undefined
  returningFocus = false

  connectedCallback() {
    this.list = this.querySelector<HTMLUListElement>('[data-search-result]')
    this.input = this.querySelector<HTMLInputElement>('[data-search-input]')
    this.status = this.querySelector<HTMLElement>('[data-search-status]')

    this.input?.addEventListener('input', this.onQuery)
    this.input?.addEventListener('focus', this.onInputFocus)
    this.list?.addEventListener('mousedown', this.onListMouseDown)
    this.addEventListener('focusout', this.onFocusOut)
    this.addEventListener('keydown', this.onKeyDown)
  }

  disconnectedCallback() {
    this.input?.removeEventListener('input', this.onQuery)
    this.input?.removeEventListener('focus', this.onInputFocus)
    this.list?.removeEventListener('mousedown', this.onListMouseDown)
    this.removeEventListener('focusout', this.onFocusOut)
    this.removeEventListener('keydown', this.onKeyDown)
  }

  onQuery = () => {
    void this.search()
  }

  onInputFocus = () => {
    if (!this.returningFocus) {
      void this.search()
    }
  }

  focusInput() {
    this.returningFocus = true
    this.input?.focus()
    this.returningFocus = false
  }

  onListMouseDown = (e: Event) => e.preventDefault()

  loadFuse() {
    if (!this.fusePromise) {
      this.fusePromise = fetch('/fuse.json')
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`Unable to load search index: ${response.status}`)
          }

          const payload = (await response.json()) as SearchIndexPayload
          const index = Fuse.parseIndex<SearchableArticle>(payload.index)
          return new Fuse(payload.list, { keys: [...searchKeys] }, index)
        })
        .catch((error) => {
          this.fusePromise = undefined
          throw error
        })
    }

    return this.fusePromise
  }

  isOpen() {
    return !!this.list?.matches(':popover-open')
  }

  show() {
    if (this.list && !this.isOpen()) {
      this.list.showPopover()
    }
  }

  hide() {
    if (this.list && this.isOpen()) {
      this.list.hidePopover()
    }
  }

  setStatus(text: string) {
    if (this.status) {
      this.status.textContent = text
    }
  }

  async search() {
    const { list, input } = this
    if (!list || !input) {
      return
    }

    const query = input.value.trim()

    if (!query) {
      list.innerHTML = ''
      this.hide()
      this.setStatus('')
      return
    }

    const fuse = await this.loadFuse()
    const results = fuse.search(query)

    if (results.length <= 0) {
      list.innerHTML = ''
      this.hide()
      this.setStatus('No results')
      return
    }

    list.innerHTML = results.map(({ item }) => renderSearchResultItem(item)).join('')
    this.show()
    this.setStatus(`${results.length} ${results.length === 1 ? 'result' : 'results'}`)
  }

  onFocusOut = (e: FocusEvent) => {
    if (!this.contains(e.relatedTarget as Node | null)) {
      this.hide()
    }
  }

  links() {
    return Array.from(this.list?.querySelectorAll<HTMLAnchorElement>('a') ?? [])
  }

  onKeyDown = (e: KeyboardEvent) => {
    const { input } = this
    const target = e.target as Node
    const inList = !!this.list?.contains(target)

    if (e.key === 'Escape') {
      if (this.isOpen()) {
        e.preventDefault()
        if (inList) {
          this.focusInput()
        }
        this.hide()
      }
      return
    }

    const forward = e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)
    const backward = e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)
    if (!forward && !backward) {
      return
    }

    const links = this.links()
    if (target === input) {
      if (forward && links.length > 0 && (this.isOpen() || e.key === 'ArrowDown')) {
        e.preventDefault()
        this.show()
        links[0].focus()
      }
      return
    }

    if (!inList) {
      return
    }

    // Safari skips links on Tab by default, so step through results explicitly.
    const current = links.findIndex((link) => link === target || link.contains(target))
    if (forward) {
      const next = links[current + 1]
      if (next) {
        e.preventDefault()
        next.focus()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
      }
    } else {
      e.preventDefault()
      if (current <= 0) {
        this.focusInput()
      } else {
        links[current - 1].focus()
      }
    }
  }
}

export const defineTypeaheadSearch = () => {
  if (!customElements.get('typeahead-search')) {
    customElements.define('typeahead-search', TypeaheadSearchElement)
  }
}
