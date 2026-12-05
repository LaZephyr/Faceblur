import { useEffect, useRef, useState } from 'react'
import { MediaWorkspace } from '../components/MediaWorkspace'
import { InspectorPanel } from '../components/InspectorPanel'
import { processImage, type BlurType } from '../services/blurService'
import type { FaceDetectionResult, MediaAsset } from '../types'
import type { ImageExportFormat } from '../types'

interface EditorPageProps {
  media: MediaAsset | null
  error: string
  onImport: () => void
  onDropFile: (file: File) => void
}

export function ImageEditor({
  media,
  error,
  onImport,
  onDropFile,
}: EditorPageProps) {
  return (
    <ImageEditorContent
      key={media?.source ?? 'empty-image-editor'}
      media={media}
      error={error}
      onImport={onImport}
      onDropFile={onDropFile}
    />
  )
}

function ImageEditorContent({
  media,
  error,
  onImport,
  onDropFile,
}: EditorPageProps) {
  const [detectionStatus, setDetectionStatus] = useState<
    'idle' | 'loading' | 'complete' | 'error'
  >('idle')
  const [detections, setDetections] = useState<FaceDetectionResult[]>([])
  const [detectionError, setDetectionError] = useState('')
  const [showBoxes, setShowBoxes] = useState(true)
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5)
  const [blurType, setBlurType] = useState<BlurType>('gaussian')
  const [intensity, setIntensity] = useState(55)
  const [padding, setPadding] = useState(12)
  const [processingStatus, setProcessingStatus] = useState<
    'idle' | 'loading' | 'complete' | 'error'
  >('idle')
  const [processingError, setProcessingError] = useState('')
  const [processedSource, setProcessedSource] = useState<string | null>(null)
  const [canExport, setCanExport] = useState(false)
  const [comparison, setComparison] = useState<'original' | 'processed'>('original')
  const [exportFormat, setExportFormat] = useState<ImageExportFormat>('png')
  const processedCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const processedUrlRef = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (processedUrlRef.current) URL.revokeObjectURL(processedUrlRef.current)
    },
    [],
  )

  function clearProcessed() {
    if (processedUrlRef.current) URL.revokeObjectURL(processedUrlRef.current)
    processedUrlRef.current = null
    processedCanvasRef.current = null
    setCanExport(false)
    setProcessedSource(null)
    setComparison('original')
  }

  function invalidateProcessedImage() {
    clearProcessed()
    setProcessingStatus('idle')
    setProcessingError('')
  }

  function toggleFaceSelection(faceId: string) {
    setDetections((current) =>
      current.map((face) =>
        face.id === faceId ? { ...face, isSelected: !face.isSelected } : face,
      ),
    )
    invalidateProcessedImage()
  }

  function setAllFacesSelected(isSelected: boolean) {
    setDetections((current) =>
      current.map((face) => ({ ...face, isSelected })),
    )
    invalidateProcessedImage()
  }

  async function runDetection() {
    if (media?.kind !== 'image') return
    clearProcessed()
    setProcessingStatus('idle')
    setProcessingError('')
    setDetectionStatus('loading')
    setDetectionError('')
    setDetections([])

    try {
      const { detectFaces } = await import('../services/faceDetectionService')
      const results = await detectFaces(media.source, confidenceThreshold)
      setDetections(results)
      setDetectionStatus('complete')
    } catch (error) {
      setDetectionError(
        error instanceof Error ? error.message : 'Face detection failed.',
      )
      setDetectionStatus('error')
    }
  }

  async function runProcessing() {
    if (media?.kind !== 'image' || detectionStatus !== 'complete') {
      setProcessingError('Load an image and complete face detection before processing.')
      setProcessingStatus('error')
      return
    }

    const selectedFaces = detections.filter((face) => face.isSelected)
    if (selectedFaces.length === 0) {
      setProcessingError(
        detections.length === 0
          ? 'No detected faces are available to blur.'
          : 'Select at least one detected face before processing.',
      )
      setProcessingStatus('error')
      return
    }

    clearProcessed()
    setProcessingStatus('loading')
    setProcessingError('')
    try {
      const original = await loadOriginalImage(media.source)
      const canvas = processImage(original, selectedFaces, {
        type: blurType,
        intensity,
        padding,
      })
      const previewBlob = await canvasToBlob(canvas, 'image/png')
      const previewUrl = URL.createObjectURL(previewBlob)
      processedCanvasRef.current = canvas
      setCanExport(true)
      processedUrlRef.current = previewUrl
      setProcessedSource(previewUrl)
      setComparison('processed')
      setProcessingStatus('complete')
    } catch (error) {
      setProcessingError(
        error instanceof Error ? error.message : 'Image processing failed.',
      )
      setProcessingStatus('error')
    }
  }

  function resetProcessedImage() {
    clearProcessed()
    setProcessingStatus('idle')
    setProcessingError('')
  }

  async function exportProcessedImage() {
    const canvas = processedCanvasRef.current
    if (!canvas) return

    if (!window.electronAPI?.saveImage) {
      setProcessingError('Image export is only available in the Electron app.')
      setProcessingStatus('error')
      return
    }

    setProcessingError('')
    try {
      const mimeType = `image/${exportFormat}`
      const blob = await canvasToBlob(
        canvas,
        mimeType,
        exportFormat === 'jpeg' ? 0.95 : undefined,
      )
      if (blob.type !== mimeType) {
        throw new Error(`This environment cannot export ${exportFormat.toUpperCase()} images.`)
      }

      const extension = exportFormat === 'jpeg' ? 'jpg' : exportFormat
      await window.electronAPI.saveImage({
        data: new Uint8Array(await blob.arrayBuffer()),
        format: exportFormat,
        suggestedName: `${media?.name.replace(/\.[^.]+$/, '') ?? 'image'}-blurred.${extension}`,
      })
    } catch (error) {
      setProcessingError(
        error instanceof Error ? error.message : 'Could not export the processed image.',
      )
      setProcessingStatus('error')
    }
  }

  return (
    <div className="editor-page">
      <div className="editor-heading">
        <div>
          <span className="eyebrow">CREATIVE WORKSPACE</span>
          <h1>Image Editor</h1>
          <p>Prepare an image for a more private share.</p>
        </div>
        <div className="local-badge">
          <span className="status-dot" />
          LOCAL WORKSPACE
        </div>
      </div>
      <div className="editor-layout">
        <MediaWorkspace
          mode="image"
          media={media}
          error={error}
          onImport={onImport}
          onDropFile={onDropFile}
          detections={detections}
          showDetectionBoxes={showBoxes}
          onFaceToggle={toggleFaceSelection}
          processedSource={processedSource}
          comparison={comparison}
          onComparisonChange={setComparison}
        />
        <InspectorPanel
          detection={{
            status: detectionStatus,
            count: detections.length,
            faces: detections,
            error: detectionError || undefined,
            canDetect: media?.kind === 'image',
            showBoxes,
            confidenceThreshold,
            onDetect: runDetection,
            onShowBoxesChange: setShowBoxes,
            onConfidenceThresholdChange: setConfidenceThreshold,
            onFaceToggle: toggleFaceSelection,
            onSelectAll: () => setAllFacesSelected(true),
            onDeselectAll: () => setAllFacesSelected(false),
          }}
          blur={{
            type: blurType,
            intensity,
            padding,
            onTypeChange: setBlurType,
            onIntensityChange: setIntensity,
            onPaddingChange: setPadding,
            status: processingStatus,
            error: processingError || undefined,
            canProcess:
              media?.kind === 'image' &&
              detectionStatus === 'complete' &&
              processingStatus !== 'loading',
            canExport,
            exportFormat,
            onExportFormatChange: setExportFormat,
            onProcess: runProcessing,
            onReset: resetProcessedImage,
            onExport: exportProcessedImage,
          }}
        />
      </div>
    </div>
  )
}

async function loadOriginalImage(source: string): Promise<HTMLImageElement> {
  if (!source.startsWith('data:image/')) {
    let url: URL
    try {
      url = new URL(source)
    } catch {
      throw new Error('The original image source is invalid.')
    }
    if (url.protocol !== 'blob:' || url.origin !== window.location.origin) {
      throw new Error('Image processing only accepts locally loaded images.')
    }
  }

  const image = new Image()
  image.src = source
  try {
    await image.decode()
  } catch (error) {
    throw new Error('Could not decode the original image for processing.', {
      cause: error,
    })
  }
  return image
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Could not encode the processed image.'))
      },
      mimeType,
      quality,
    )
  })
}
