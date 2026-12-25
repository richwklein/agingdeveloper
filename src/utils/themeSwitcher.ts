type ThemeOption = 'light' | 'dark' | 'system'

export class ThemeSwitcher extends HTMLElement {
  select: HTMLSelectElement | null = null
  themeIcons: Element[] = []
  mediaQuery: MediaQueryList
  onChangeHandler: (event: Event) => void
  onSystemThemeChangeHandler: () => void

  constructor() {
    super()
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    this.onChangeHandler = this.onChange.bind(this)
    this.onSystemThemeChangeHandler = this.onSystemThemeChange.bind(this)
  }

  connectedCallback() {
    this.select = this.querySelector<HTMLSelectElement>('select[data-theme-select]')
    this.themeIcons = Array.from(this.querySelectorAll('[data-theme-icon]'))
    if (this.select) {
      this.select.addEventListener('change', this.onChangeHandler)
    }

    this.mediaQuery.addEventListener('change', this.onSystemThemeChangeHandler)
    this.syncUi(this.getSelectedTheme())
    this.applyTheme(this.getSelectedTheme())
  }

  disconnectedCallback() {
    if (this.select) {
      this.select.removeEventListener('change', this.onChangeHandler)
    }

    this.mediaQuery.removeEventListener('change', this.onSystemThemeChangeHandler)
  }

  getSelectedTheme(): ThemeOption {
    const stored = localStorage.getItem('theme')
    if (stored === 'light' || stored === 'dark') {
      return stored
    }

    return 'system'
  }

  onChange(event: Event) {
    const selected = (event.currentTarget as HTMLSelectElement).value as ThemeOption
    if (!['system', 'light', 'dark'].includes(selected)) {
      return
    }

    if (selected === 'system') {
      localStorage.removeItem('theme')
    } else {
      localStorage.setItem('theme', selected)
    }

    this.applyTheme(selected)
    this.syncUi(selected)
  }

  onSystemThemeChange() {
    if (this.getSelectedTheme() === 'system') {
      this.applyTheme('system')
    }
  }

  applyTheme(theme: ThemeOption) {
    const useDark = theme === 'dark' || (theme === 'system' && this.mediaQuery.matches)

    document.documentElement.classList.toggle('dark', useDark)
  }

  syncUi(theme: ThemeOption) {
    if (this.select) {
      this.select.value = theme
    }

    for (const icon of this.themeIcons) {
      const iconTheme = icon.getAttribute('data-theme-icon')
      icon.classList.toggle('hidden', iconTheme !== theme)
    }
  }
}

export const defineThemeSwitcher = () => {
  if (!customElements.get('theme-switcher')) {
    customElements.define('theme-switcher', ThemeSwitcher)
  }
}
