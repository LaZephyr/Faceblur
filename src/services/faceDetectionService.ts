import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision'
import type { FaceDetectionResult } from '../types'

let detectorPromise: Promise<FaceDetector> | undefined

export async function detectFaces(
  imageSource: string,
  confidenceThreshold = 0.5,
): Promise<FaceDetectionResult[]> {
  if (
    !Number.isFinite(confidenceThreshold) ||
    confidenceThreshold < 0 ||
    confidenceThreshold > 1
  ) {
    throw new Error('Confidence threshold must be between 0 and 1.')
  }

  const imageBitmap = await loadLocalImage(imageSource)

  try {
    const detector = await getDetector()
    await detector.setOptions({ minDetectionConfidence: confidenceThreshold })
    const { detections } = detector.detect(imageBitmap)

    return detections.map((detection, index) => {
      const box = detection.boundingBox
      if (
        !box ||
        !Number.isFinite(box.originX) ||
        !Number.isFinite(box.originY) ||
        !Number.isFinite(box.width) ||
        !Number.isFinite(box.height) ||
        box.width <= 0 ||
        box.height <= 0
      ) {
        throw new Error('The detector returned an invalid face bounding box.')
      }

      const x = clamp(box.originX / imageBitmap.width)
      const y = clamp(box.originY / imageBitmap.height)
      const right = clamp((box.originX + box.width) / imageBitmap.width)
      const bottom = clamp((box.originY + box.height) / imageBitmap.height)
      const score = detection.categories[0]?.score
      if (right <= x || bottom <= y || score === undefined || !Number.isFinite(score)) {
        throw new Error('The detector returned invalid face coordinates or confidence.')
      }

      return {
        id: `face-${index + 1}`,
        x,
        y,
        width: right - x,
        height: bottom - y,
        confidence: clamp(score),
        isSelected: true,
      }
    })
  } finally {
    imageBitmap.close()
  }
}

export function disposeFaceDetectionService(): void {
  const activeDetectorPromise = detectorPromise
  detectorPromise = undefined
  if (activeDetectorPromise) {
    void activeDetectorPromise.then(
      (detector) => detector.close(),
      () => undefined,
    )
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', disposeFaceDetectionService, { once: true })
}

function getDetector(): Promise<FaceDetector> {
  if (!detectorPromise) {
    const wasmRoot = new URL('mediapipe/wasm/', window.location.href).href
    const modelPath = new URL(
      'models/face_detector_full_range.tflite',
      window.location.href,
    ).href

    detectorPromise = FilesetResolver.forVisionTasks(wasmRoot)
      .then((fileset) =>
        FaceDetector.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: modelPath,
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          minDetectionConfidence: 0.5,
        }),
      )
      .catch((error: unknown) => {
        detectorPromise = undefined
        throw new Error('Could not initialize the local face detector.', {
          cause: error,
        })
      })
  }

  return detectorPromise
}

async function loadLocalImage(source: string): Promise<ImageBitmap> {
  let localSource: string
  if (source.startsWith('data:image/')) {
    localSource = source
  } else {
    let url: URL
    try {
      url = new URL(source)
    } catch {
      throw new Error('The image source is invalid.')
    }

    if (url.protocol !== 'blob:' || url.origin !== window.location.origin) {
      throw new Error('Face detection only accepts local image data.')
    }
    localSource = url.href
  }

  try {
    const response = await fetch(localSource)
    if (!response.ok) throw new Error(`Image load returned ${response.status}.`)
    const imageBlob = await response.blob()
    if (!imageBlob.type.startsWith('image/')) {
      throw new Error('The selected data is not an image.')
    }
    const imageBitmap = await createImageBitmap(imageBlob)
    if (imageBitmap.width === 0 || imageBitmap.height === 0) {
      imageBitmap.close()
      throw new Error('The image has invalid dimensions.')
    }
    return imageBitmap
  } catch (error) {
    throw new Error('Could not decode the selected image for face detection.', {
      cause: error,
    })
  }
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value))
}
