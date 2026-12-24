import { clearPlaceholder, PLACEHOLDER_ATTRIBUTE, watchPlaceholders } from '@utils/placeholder'
import { describe, expect, test, vi } from 'vitest'

const createImage = (complete: boolean) => {
  const listeners = new Map<string, () => void>()
  const image = {
    complete,
    style: { removeProperty: vi.fn() },
    removeAttribute: vi.fn(),
    addEventListener: vi.fn((type: string, listener: () => void) => {
      listeners.set(type, listener)
    }),
  }
  const fire = (type: string) => listeners.get(type)?.()
  return { image, fire }
}

type TestImage = Parameters<typeof clearPlaceholder>[0]

describe('clearPlaceholder', () => {
  test('removes the placeholder styles and marker attribute', () => {
    const { image } = createImage(false)

    clearPlaceholder(image as unknown as TestImage)

    expect(image.style.removeProperty).toHaveBeenCalledWith('background-image')
    expect(image.style.removeProperty).toHaveBeenCalledWith('color')
    expect(image.removeAttribute).toHaveBeenCalledWith(PLACEHOLDER_ATTRIBUTE)
  })
})

describe('watchPlaceholders', () => {
  test('clears images that have already loaded without adding listeners', () => {
    const { image } = createImage(true)

    watchPlaceholders([image as unknown as TestImage])

    expect(image.style.removeProperty).toHaveBeenCalledWith('background-image')
    expect(image.addEventListener).not.toHaveBeenCalled()
  })

  test('waits for pending images to load before clearing', () => {
    const { image, fire } = createImage(false)

    watchPlaceholders([image as unknown as TestImage])

    expect(image.style.removeProperty).not.toHaveBeenCalled()
    fire('load')
    expect(image.style.removeProperty).toHaveBeenCalledWith('background-image')
    expect(image.removeAttribute).toHaveBeenCalledWith(PLACEHOLDER_ATTRIBUTE)
  })

  test('clears pending images that fail to load so alt text shows', () => {
    const { image, fire } = createImage(false)

    watchPlaceholders([image as unknown as TestImage])
    fire('error')

    expect(image.style.removeProperty).toHaveBeenCalledWith('color')
  })

  test('registers one-time load and error listeners', () => {
    const { image } = createImage(false)

    watchPlaceholders([image as unknown as TestImage])

    expect(image.addEventListener).toHaveBeenCalledWith('load', expect.any(Function), {
      once: true,
    })
    expect(image.addEventListener).toHaveBeenCalledWith('error', expect.any(Function), {
      once: true,
    })
  })

  test('handles each image independently', () => {
    const loaded = createImage(true)
    const pending = createImage(false)

    watchPlaceholders([loaded.image, pending.image] as unknown as TestImage[])

    expect(loaded.image.style.removeProperty).toHaveBeenCalled()
    expect(pending.image.style.removeProperty).not.toHaveBeenCalled()
  })
})
