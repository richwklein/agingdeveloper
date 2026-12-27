type ThemeOption = 'light' | 'dark' | 'system'

export class ThemeSwitcher extends HTMLElement {
  select: HTMLSelectElement | null = null
  themeIcons: Element[] = []
  mediaQuery: MediaQueryList
  private selectedTheme?: ThemeOption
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
    this.selectedTheme ??= this.getSelectedTheme()
    this.syncUi(this.selectedTheme)
    this.applyTheme(this.selectedTheme)
  }

  disconnectedCallback() {
    if (this.select) {
      this.select.removeEventListener('change', this.onChangeHandler)
    }

    this.mediaQuery.removeEventListener('change', this.onSystemThemeChangeHandler)
  }

  getSelectedTheme(): ThemeOption {
    try {
      const stored = localStorage.getItem('theme')
      return stored === 'light' || stored === 'dark' ? stored : 'system'
    } catch {
      return 'system'
    }
  }

  onChange(event: Event) {
    const selected = (event.currentTarget as HTMLSelectElement).value as ThemeOption
    if (!['system', 'light', 'dark'].includes(selected)) {
      return
    }

    this.selectedTheme = selected
    this.applyTheme(selected)
    this.syncUi(selected)

    try {
      if (selected === 'system') {
        localStorage.removeItem('theme')
      } else {
        localStorage.setItem('theme', selected)
      }
    } catch {
      // The choice still applies to this page when it cannot be saved.
    }
  }

  onSystemThemeChange() {
    if (this.selectedTheme === 'system') {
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
