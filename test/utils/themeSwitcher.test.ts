// @vitest-environment happy-dom
import { defineThemeSwitcher } from '@utils/themeSwitcher'
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'

const mount = (html: string) => {
  const template = document.createElement('template')
  template.innerHTML = html
  document.body.appendChild(template.content)
}

const denyStorage = () => {
  throw new DOMException('Storage is blocked', 'SecurityError')
}

const markup = `
  <theme-switcher>
    <span data-theme-icon="system"></span>
    <span data-theme-icon="light" class="hidden"></span>
    <span data-theme-icon="dark" class="hidden"></span>
    <select data-theme-select>
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </theme-switcher>
`

describe('themeSwitcher', () => {
  let systemDark: boolean
  let systemListeners: Set<() => void>

  const select = () => document.querySelector('select') as HTMLSelectElement
  const isDark = () => document.documentElement.classList.contains('dark')
  const icon = (name: string) => document.querySelector(`[data-theme-icon="${name}"]`) as Element

  const choose = (value: string) => {
    const element = select()
    element.value = value
    element.dispatchEvent(new Event('change'))
  }

  const changeSystemTheme = (dark: boolean) => {
    systemDark = dark
    systemListeners.forEach((listener) => listener())
  }

  beforeAll(() => {
    defineThemeSwitcher()
  })

  beforeEach(() => {
    systemDark = false
    systemListeners = new Set()
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return systemDark
      },
      addEventListener: (_: string, listener: () => void) => systemListeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => systemListeners.delete(listener),
    }))
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  test('that defining twice does not throw', () => {
    expect(() => defineThemeSwitcher()).not.toThrow()
  })

  test('that no stored theme selects system', () => {
    mount(markup)

    expect(select().value).toBe('system')
    expect(icon('system').classList.contains('hidden')).toBe(false)
    expect(icon('light').classList.contains('hidden')).toBe(true)
    expect(isDark()).toBe(false)
  })

  test('that no stored theme follows a dark system preference', () => {
    systemDark = true
    mount(markup)

    expect(isDark()).toBe(true)
  })

  test('that a blocked storage read falls back to the system preference', () => {
    vi.stubGlobal('localStorage', { getItem: denyStorage })
    systemDark = true
    mount(markup)

    expect(select().value).toBe('system')
    expect(icon('system').classList.contains('hidden')).toBe(false)
    expect(isDark()).toBe(true)
    changeSystemTheme(false)
    expect(isDark()).toBe(false)
  })

  test('that an explicit theme survives system changes when storage writes fail', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: denyStorage })
    mount(markup)
    choose('dark')

    expect(isDark()).toBe(true)
    expect(icon('dark').classList.contains('hidden')).toBe(false)
    changeSystemTheme(true)
    changeSystemTheme(false)
    expect(isDark()).toBe(true)
  })

  test('that system changes apply even if the old preference cannot be removed', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'dark', removeItem: denyStorage })
    mount(markup)
    choose('system')

    expect(isDark()).toBe(false)
    expect(icon('system').classList.contains('hidden')).toBe(false)
    changeSystemTheme(true)
    expect(isDark()).toBe(true)
  })

  test('that a stored light theme is applied', () => {
    localStorage.setItem('theme', 'light')
    systemDark = true
    mount(markup)

    expect(select().value).toBe('light')
    expect(icon('light').classList.contains('hidden')).toBe(false)
    expect(icon('system').classList.contains('hidden')).toBe(true)
    expect(isDark()).toBe(false)
  })

  test('that a stored dark theme is applied', () => {
    localStorage.setItem('theme', 'dark')
    mount(markup)

    expect(select().value).toBe('dark')
    expect(icon('dark').classList.contains('hidden')).toBe(false)
    expect(isDark()).toBe(true)
  })

  test('that choosing a theme stores and applies it', () => {
    mount(markup)
    choose('dark')

    expect(localStorage.getItem('theme')).toBe('dark')
    expect(isDark()).toBe(true)
    expect(icon('dark').classList.contains('hidden')).toBe(false)
    expect(icon('system').classList.contains('hidden')).toBe(true)
  })

  test('that choosing system removes the stored theme', () => {
    localStorage.setItem('theme', 'dark')
    mount(markup)
    choose('system')

    expect(localStorage.getItem('theme')).toBeNull()
    expect(isDark()).toBe(false)
  })

  test('that an invalid value is ignored', () => {
    mount(markup)
    const element = select()
    element.innerHTML += '<option value="bogus">Bogus</option>'
    choose('bogus')

    expect(localStorage.getItem('theme')).toBeNull()
    expect(isDark()).toBe(false)
  })

  test('that a system change applies in system mode', () => {
    mount(markup)
    changeSystemTheme(true)

    expect(isDark()).toBe(true)
  })

  test('that a system change is ignored when a theme is stored', () => {
    localStorage.setItem('theme', 'light')
    mount(markup)
    changeSystemTheme(true)

    expect(isDark()).toBe(false)
  })

  test('that it applies the theme without a select', () => {
    localStorage.setItem('theme', 'dark')
    mount('<theme-switcher><span data-theme-icon="dark" class="hidden"></span></theme-switcher>')

    expect(isDark()).toBe(true)
    expect(icon('dark').classList.contains('hidden')).toBe(false)
    expect(() => (document.body.innerHTML = '')).not.toThrow()
  })

  test('that listeners are removed on disconnect', () => {
    mount(markup)
    expect(systemListeners.size).toBe(1)

    const element = select()
    document.body.innerHTML = ''
    expect(systemListeners.size).toBe(0)

    element.value = 'dark'
    element.dispatchEvent(new Event('change'))
    expect(localStorage.getItem('theme')).toBeNull()
  })
})
