import { useState } from 'react'
import { MediaWorkspace } from '../components/MediaWorkspace'
import { InspectorPanel } from '../components/InspectorPanel'
import type { FaceDetectionResult, MediaAsset } from '../types'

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

  async function runDetection() {
    if (media?.kind !== 'image') return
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
        />
        <InspectorPanel
          detection={{
            status: detectionStatus,
            count: detections.length,
            error: detectionError || undefined,
            canDetect: media?.kind === 'image',
            showBoxes,
            confidenceThreshold,
            onDetect: runDetection,
            onShowBoxesChange: setShowBoxes,
            onConfidenceThresholdChange: setConfidenceThreshold,
          }}
        />
      </div>
    </div>
  )
}
