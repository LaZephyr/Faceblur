import { useState, type DragEvent } from 'react'
import {
  FileVideo2,
  ImagePlus,
  Import,
  Maximize2,
  Minus,
  Plus,
  Upload,
} from 'lucide-react'
import type { FaceDetectionResult, MediaAsset } from '../types'

interface MediaWorkspaceProps {
  mode: 'image' | 'video'
  media: MediaAsset | null
  error: string
  onImport: () => void
  onDropFile: (file: File) => void
  detections?: FaceDetectionResult[]
  showDetectionBoxes?: boolean
  onFaceToggle?: (faceId: string) => void
  processedSource?: string | null
  comparison?: 'original' | 'processed'
  onComparisonChange?: (view: 'original' | 'processed') => void
}

export function MediaWorkspace({
  mode,
  media,
  error,
  onImport,
  onDropFile,
  detections = [],
  showDetectionBoxes = false,
  onFaceToggle,
  processedSource = null,
  comparison = 'original',
  onComparisonChange,
}: MediaWorkspaceProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [zoomState, setZoomState] = useState({
    media,
    value: 1,
  })
  const zoom = zoomState.media === media ? zoomState.value : 1

  function updateZoom(value: number) {
    setZoomState({ media, value })
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) onDropFile(file)
  }

  return (
    <section
      className={`media-workspace${isDragging ? ' is-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDragging(false)
        }
      }}
      onDrop={handleDrop}
      aria-label={`${mode === 'image' ? 'Image' : 'Video'} workspace`}
    >
      <div className="canvas-toolbar">
        <div className="canvas-context">
          <span className="canvas-mode-dot" />
          {mode === 'image' ? 'IMAGE CANVAS' : 'VIDEO CANVAS'}
        </div>
        {mode === 'image' && media?.kind === 'image' ? (
          <div className="canvas-toolbar-actions">
            {processedSource && (
              <div className="comparison-toggle" aria-label="Image comparison mode">
                <button
                  type="button"
                  aria-pressed={comparison === 'original'}
                  onClick={() => onComparisonChange?.('original')}
                >
                  Original
                </button>
                <button
                  type="button"
                  aria-pressed={comparison === 'processed'}
                  onClick={() => onComparisonChange?.('processed')}
                >
                  Processed
                </button>
              </div>
            )}
            <div className="zoom-controls" aria-label="Image zoom controls">
              <button
                className="icon-button"
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={zoom <= 0.25}
                onClick={() => updateZoom(Math.max(0.25, zoom - 0.25))}
              >
                <Minus size={14} />
              </button>
              <span className="zoom-level">{Math.round(zoom * 100)}%</span>
              <button
                className="icon-button"
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                disabled={zoom >= 4}
                onClick={() => updateZoom(Math.min(4, zoom + 0.25))}
              >
                <Plus size={14} />
              </button>
              <button
                className="icon-button"
                type="button"
                aria-label="Fit to screen"
                title="Fit to screen"
                onClick={() => updateZoom(1)}
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>
        ) : (
          <span className="canvas-hint">Preview</span>
        )}
      </div>

      <div className="canvas-area">
        {media ? (
          <div className={`media-preview ${media.kind === 'video' ? 'video-preview' : ''}`}>
            {media.kind === 'image' ? (
              <div
                className="image-preview-stage"
                style={{ transform: `scale(${zoom})` }}
              >
                <img
                  src={
                    comparison === 'processed' && processedSource
                      ? processedSource
                      : media.source
                  }
                  alt={`${comparison === 'processed' && processedSource ? 'Processed' : 'Original'} preview of ${media.name}`}
                />
                {showDetectionBoxes && detections.length > 0 && (
                  <div className="face-detection-overlay" aria-label="Detected faces">
                    {detections.map((face, index) => (
                      <button
                        key={face.id}
                        className={`face-detection-box${face.isSelected ? ' is-selected' : ' is-excluded'}`}
                        type="button"
                        aria-pressed={face.isSelected}
                        aria-label={`Face ${index + 1}, ${Math.round(face.confidence * 100)}% confidence, ${face.isSelected ? 'selected for blurring' : 'excluded from blurring'}`}
                        title={`Face ${index + 1} · ${face.isSelected ? 'Selected' : 'Excluded'}`}
                        style={{
                          left: `${face.x * 100}%`,
                          top: `${face.y * 100}%`,
                          width: `${face.width * 100}%`,
                          height: `${face.height * 100}%`,
                        }}
                        onClick={() => onFaceToggle?.(face.id)}
                      >
                        <span>Face {index + 1} · {Math.round(face.confidence * 100)}%</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="video-placeholder">
                <div className="video-placeholder-icon">
                  <FileVideo2 size={26} />
                </div>
                <strong>Video preview</strong>
                <span>Video playback and processing are not available yet.</span>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-workspace">
            <div className="upload-illustration">
              <div className="upload-icon-backdrop">
                {mode === 'image' ? (
                  <ImagePlus size={27} strokeWidth={1.55} />
                ) : (
                  <FileVideo2 size={27} strokeWidth={1.55} />
                )}
              </div>
              <div className="upload-float-icon">
                <Upload size={15} />
              </div>
            </div>
            <h2>Drop your image or video here</h2>
            <p>Bring in a file to start your privacy workflow.</p>
            <button
              className="button button-primary empty-import-button"
              onClick={onImport}
              type="button"
            >
              <Import size={16} />
              Import Media
            </button>
            <div className="supported-formats">
              <span>SUPPORTED FORMATS</span>
              <div>
                {(mode === 'image'
                  ? ['JPG', 'JPEG', 'PNG', 'WEBP']
                  : ['MP4', 'MOV', 'WEBM']
                ).map((format) => (
                  <span className="format-chip" key={format}>
                    {format}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="canvas-footer">
        {media ? (
          <>
            <span className="media-name">{media.name}</span>
            <span className="media-kind">
              {media.kind === 'image'
                ? `IMAGE · ${media.width} × ${media.height}`
                : 'VIDEO · ORIGINAL'}
            </span>
          </>
        ) : (
          <span>READY TO IMPORT</span>
        )}
        {error && <span className="import-error" role="alert">{error}</span>}
      </div>
    </section>
  )
}
