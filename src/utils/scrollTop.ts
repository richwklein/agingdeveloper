export class ScrollTopElement extends HTMLElement {
  private link: HTMLAnchorElement | null = null
  private observer: IntersectionObserver | null = null

  connectedCallback() {
    this.link = this.querySelector('a')
    this.link?.addEventListener('click', this.onClick)

    if (!CSS.supports('animation-timeline: scroll()')) {
      const sentinel = this.querySelector('[data-scroll-sentinel]')
      if (sentinel) {
        this.observer = new IntersectionObserver(([entry]) => {
          this.toggleAttribute('data-revealed', !entry.isIntersecting)
        })
        this.observer.observe(sentinel)
      }
    }
  }

  disconnectedCallback() {
    this.link?.removeEventListener('click', this.onClick)
    this.observer?.disconnect()
    this.observer = null
  }

  private onClick = (event: Event) => {
    event.preventDefault()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }
}

export const defineScrollTop = () => {
  if (!customElements.get('scroll-top')) {
    customElements.define('scroll-top', ScrollTopElement)
  }
}
