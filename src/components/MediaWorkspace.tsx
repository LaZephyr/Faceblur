import { useState, type DragEvent } from 'react'
import { FileVideo2, ImagePlus, Import, Upload } from 'lucide-react'
import type { MediaAsset } from '../types'

interface MediaWorkspaceProps {
  mode: 'image' | 'video'
  media: MediaAsset | null
  error: string
  onImport: () => void
  onDropFile: (file: File) => void
}

export function MediaWorkspace({
  mode,
  media,
  error,
  onImport,
  onDropFile,
}: MediaWorkspaceProps) {
  const [isDragging, setIsDragging] = useState(false)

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
        <span className="canvas-hint">Preview</span>
      </div>

      <div className="canvas-area">
        {media ? (
          <div className={`media-preview ${media.kind === 'video' ? 'video-preview' : ''}`}>
            {media.kind === 'image' ? (
              <img src={media.source} alt={`Preview of ${media.name}`} />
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
                {['JPG', 'JPEG', 'PNG', 'MP4', 'MOV', 'WEBM'].map((format) => (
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
              {media.kind === 'image' ? 'IMAGE' : 'VIDEO'} · ORIGINAL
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
