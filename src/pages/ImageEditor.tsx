import { MediaWorkspace } from '../components/MediaWorkspace'
import { InspectorPanel } from '../components/InspectorPanel'
import type { MediaAsset } from '../types'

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
        />
        <InspectorPanel />
      </div>
    </div>
  )
}
