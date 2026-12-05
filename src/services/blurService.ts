import type { FaceDetectionResult } from '../types'

export type BlurType = 'gaussian' | 'pixelation' | 'solid-mask'

export interface BlurOptions {
  type: BlurType
  intensity: number
  padding: number
}

export function processImage(
  original: HTMLImageElement | ImageBitmap,
  faces: FaceDetectionResult[],
  options: BlurOptions,
): HTMLCanvasElement {
  const width =
    original instanceof HTMLImageElement ? original.naturalWidth : original.width
  const height =
    original instanceof HTMLImageElement ? original.naturalHeight : original.height

  if (width <= 0 || height <= 0) {
    throw new Error('The original image has invalid dimensions.')
  }
  if (
    !Number.isFinite(options.intensity) ||
    options.intensity < 0 ||
    options.intensity > 100 ||
    !Number.isFinite(options.padding) ||
    options.padding < 0
  ) {
    throw new Error('Blur intensity or padding is invalid.')
  }

  const regions = faces.filter((face) => face.isSelected).map((face) => {
    if (
      ![face.x, face.y, face.width, face.height].every(Number.isFinite) ||
      face.width <= 0 ||
      face.height <= 0
    ) {
      throw new Error('Face detection returned an invalid bounding box.')
    }

    const left = Math.max(0, face.x * width - options.padding)
    const top = Math.max(0, face.y * height - options.padding)
    const right = Math.min(width, (face.x + face.width) * width + options.padding)
    const bottom = Math.min(height, (face.y + face.height) * height + options.padding)
    return { left, top, right, bottom }
  }).filter((region) => region.right > region.left && region.bottom > region.top)
  const largestFaceDimension = regions.reduce(
    (largest, region) =>
      Math.max(
        largest,
        region.right - region.left,
        region.bottom - region.top,
      ),
    1,
  )

  const output = document.createElement('canvas')
  output.width = width
  output.height = height
  const context = output.getContext('2d')
  if (!context) throw new Error('Could not create an image processing canvas.')
  context.drawImage(original, 0, 0, width, height)

  if (regions.length === 0) return output

  if (options.type === 'solid-mask') {
    context.fillStyle = '#000'
    for (const region of regions) {
      context.fillRect(
        region.left,
        region.top,
        region.right - region.left,
        region.bottom - region.top,
      )
    }
    return output
  }

  context.save()
  context.beginPath()
  for (const region of regions) {
    context.rect(
      region.left,
      region.top,
      region.right - region.left,
      region.bottom - region.top,
    )
  }
  context.clip()

  if (options.type === 'gaussian') {
    const blurred = document.createElement('canvas')
    blurred.width = width
    blurred.height = height
    const blurredContext = blurred.getContext('2d')
    if (!blurredContext) {
      context.restore()
      throw new Error('Could not create the Gaussian blur canvas.')
    }

    const blurRadius =
      (options.intensity / 100) *
      Math.max(8, Math.min(80, largestFaceDimension * 0.4))
    blurredContext.filter = `blur(${blurRadius}px)`
    blurredContext.drawImage(original, 0, 0, width, height)
    context.drawImage(blurred, 0, 0)
  } else {
    const pixelSize = Math.max(
      1,
      Math.round(
        1 + (options.intensity / 100) * Math.max(16, Math.min(96, largestFaceDimension * 0.25)),
      ),
    )
    const mosaic = document.createElement('canvas')
    mosaic.width = Math.max(1, Math.ceil(width / pixelSize))
    mosaic.height = Math.max(1, Math.ceil(height / pixelSize))
    const mosaicContext = mosaic.getContext('2d')
    if (!mosaicContext) {
      context.restore()
      throw new Error('Could not create the pixelation canvas.')
    }
    mosaicContext.drawImage(original, 0, 0, mosaic.width, mosaic.height)
    context.imageSmoothingEnabled = false
    context.drawImage(mosaic, 0, 0, width, height)
  }

  context.restore()
  return output
}
