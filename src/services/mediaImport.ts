import type { ImageAsset, MediaAsset } from '../types'

const imageExtensions = new Set(['jpg', 'jpeg', 'png', 'webp'])
const videoExtensions = new Set(['mp4', 'mov', 'webm'])

export function getMediaKind(filename: string): MediaAsset['kind'] | null {
  const extension = filename.split('.').pop()?.toLowerCase()
  if (!extension) return null
  if (imageExtensions.has(extension)) return 'image'
  if (videoExtensions.has(extension)) return 'video'
  return null
}

export async function importLocalFile(file: File): Promise<MediaAsset> {
  const kind = getMediaKind(file.name)
  if (!kind) {
    throw new Error('Choose a JPG, JPEG, PNG, WebP, MP4, MOV, or WebM file.')
  }

  const source = URL.createObjectURL(file)
  if (kind === 'video') {
    return { name: file.name, kind, source }
  }

  try {
    const dimensions = await readImageDimensions(source)
    const image: ImageAsset = {
      name: file.name,
      kind,
      source,
      ...dimensions,
    }
    return image
  } catch {
    URL.revokeObjectURL(source)
    throw new Error('The selected file is not a valid supported image.')
  }
}

function readImageDimensions(source: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('Image decoding failed.'))
    image.src = source
  })
}
