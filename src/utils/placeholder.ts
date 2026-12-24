export const PLACEHOLDER_ATTRIBUTE = 'data-placeholder'

type PlaceholderImage = Pick<
  HTMLImageElement,
  'complete' | 'style' | 'removeAttribute' | 'addEventListener'
>

/**
 * Remove the blur placeholder styles from an image.
 *
 * @param image - The image to clear.
 */
export const clearPlaceholder = (image: PlaceholderImage): void => {
  image.style.removeProperty('background-image')
  image.style.removeProperty('color')
  image.removeAttribute(PLACEHOLDER_ATTRIBUTE)
}

/**
 * Clear each image's blur placeholder once it loads or fails, so transparent images don't show it.
 *
 * @param images - The images rendered with a placeholder.
 */
export const watchPlaceholders = (images: Iterable<PlaceholderImage>): void => {
  for (const image of images) {
    if (image.complete) {
      clearPlaceholder(image)
      continue
    }

    const clear = () => clearPlaceholder(image)
    image.addEventListener('load', clear, { once: true })
    image.addEventListener('error', clear, { once: true })
  }
}
