import { createBlurDataUrl, normalizeImageKey } from '@utils/image'
import { describe, expect, test } from 'vitest'

import avatar from '../../content/image/wizard.jpg'

describe('normalizeImageKey', () => {
  test('removes query strings and decodes URL-encoded paths', () => {
    expect(normalizeImageKey('/_astro/my%20image.jpg?v=123')).toBe('/_astro/my image.jpg')
  })

  test('normalizes /@fs sources to absolute filesystem paths', () => {
    expect(normalizeImageKey('/@fs/Users/example/project/content/article/image.jpg?import')).toBe(
      '/Users/example/project/content/article/image.jpg'
    )
  })
})

describe('createBlurDataUrl', () => {
  test('returns null when the source image path cannot be resolved', async () => {
    const result = await createBlurDataUrl({
      src: '/_astro/does-not-exist.jpg',
      width: 100,
      height: 80,
      format: 'jpg',
    })

    expect(result).toBeNull()
  })

  test('creates a JPEG data URL for an image in the content directory', async () => {
    const result = await createBlurDataUrl(avatar)

    expect(result).toMatch(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
  })

  test('returns the same data URL on repeated calls', async () => {
    const first = await createBlurDataUrl(avatar)
    const second = await createBlurDataUrl(avatar)

    expect(second).toBe(first)
  })
})
