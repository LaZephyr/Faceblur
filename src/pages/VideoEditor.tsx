import { MediaWorkspace } from '../components/MediaWorkspace'
import { InspectorPanel } from '../components/InspectorPanel'
import type { MediaAsset } from '../types'

interface VideoEditorProps {
  media: MediaAsset | null
  error: string
  onImport: () => void
  onDropFile: (file: File) => void
}

export function VideoEditor({
  media,
  error,
  onImport,
  onDropFile,
}: VideoEditorProps) {
  return (
    <div className="editor-page">
      <div className="editor-heading">
        <div>
          <span className="eyebrow">CREATIVE WORKSPACE</span>
          <h1>Video Editor</h1>
          <p>Review video media before processing tools arrive.</p>
        </div>
        <div className="local-badge">
          <span className="status-dot" />
          LOCAL WORKSPACE
        </div>
      </div>
      <div className="editor-layout">
        <MediaWorkspace
          mode="video"
          media={media}
          error={error}
          onImport={onImport}
          onDropFile={onDropFile}
        />
        <InspectorPanel />
      </div>
    </div>
  )
}
