export interface ImageAsset {
  name: string
  kind: 'image'
  source: string
  width: number
  height: number
}

export interface VideoAsset {
  name: string
  kind: 'video'
  source: string
}

export type MediaAsset = ImageAsset | VideoAsset

export type NativeMediaSelection =
  | { status: 'cancelled' }
  | {
      status: 'selected'
      media:
        | {
            name: string
            kind: 'image'
            previewDataUrl: string
            width: number
            height: number
          }
        | { name: string; kind: 'video' }
    }
  | { status: 'error'; message: string }

export type ImageExportFormat = 'png' | 'jpeg' | 'webp'

export interface ImageSaveRequest {
  data: Uint8Array
  format: ImageExportFormat
  suggestedName: string
}

export type ImageSaveResult = { status: 'saved' } | { status: 'cancelled' }

/** Bounding-box values are normalized to the source image dimensions (0–1). */
export interface FaceDetectionResult {
  id: string
  x: number
  y: number
  width: number
  height: number
  confidence: number
  isSelected: boolean
}
