import { useEffect, useRef, useState } from 'react'
import { Sidebar, type NavigationPage } from './components/Sidebar'
import { Toolbar } from './components/Toolbar'
import { Dashboard } from './pages/Dashboard'
import { ImageEditor } from './pages/ImageEditor'
import { VideoEditor } from './pages/VideoEditor'
import type { MediaAsset } from './types'
import { importLocalFile } from './services/mediaImport'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState<NavigationPage>('image-editor')
  const [media, setMedia] = useState<MediaAsset | null>(null)
  const [importError, setImportError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    },
    [],
  )

  async function setImportedFile(file: File) {
    let imported: MediaAsset
    try {
      imported = await importLocalFile(file)
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : 'Could not open the selected file.',
      )
      return
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = imported.source.startsWith('blob:')
      ? imported.source
      : null
    setMedia(imported)
    setImportError('')
    setActivePage(imported.kind === 'image' ? 'image-editor' : 'video-editor')
  }

  async function importMedia() {
    setImportError('')

    if (!window.electronAPI) {
      fileInputRef.current?.click()
      return
    }

    try {
      const selectedMedia = await window.electronAPI.selectMedia()
      if (selectedMedia.status === 'cancelled') return
      if (selectedMedia.status === 'error') {
        setImportError(selectedMedia.message)
        return
      }

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
      const { media: selected } = selectedMedia
      const imported: MediaAsset =
        selected.kind === 'image'
          ? {
              name: selected.name,
              kind: selected.kind,
              source: selected.previewDataUrl,
              width: selected.width,
              height: selected.height,
            }
          : { ...selected, source: '' }
      setMedia(imported)
      setActivePage(imported.kind === 'image' ? 'image-editor' : 'video-editor')
    } catch (error) {
      console.error('Unable to import media:', error)
      setImportError('Could not open the media picker. Please try again.')
    }
  }

  const activeTitle =
    activePage === 'image-editor'
      ? 'Image Editor'
      : activePage === 'video-editor'
        ? 'Video Editor'
        : activePage === 'dashboard'
          ? 'Dashboard'
          : activePage === 'batch'
            ? 'Batch Processing'
            : activePage === 'history'
              ? 'History'
              : 'Settings'

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="app-main">
        <Toolbar
          projectName={media?.name ?? 'Untitled project'}
          onImport={importMedia}
        />
        <input
          ref={fileInputRef}
          className="visually-hidden"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,.webm"
          aria-hidden="true"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            if (file) setImportedFile(file)
            event.currentTarget.value = ''
          }}
        />
        <main className="page-content">
          {activePage === 'dashboard' ? (
            <Dashboard onNavigate={setActivePage} onImport={importMedia} />
          ) : activePage === 'image-editor' ? (
            <ImageEditor
              media={media?.kind === 'image' ? media : null}
              error={importError}
              onImport={importMedia}
              onDropFile={setImportedFile}
            />
          ) : activePage === 'video-editor' ? (
            <VideoEditor
              media={media?.kind === 'video' ? media : null}
              error={importError}
              onImport={importMedia}
              onDropFile={setImportedFile}
            />
          ) : (
            <section className="coming-soon-page">
              <span className="eyebrow">FACEBLUR STUDIO</span>
              <h1>{activeTitle}</h1>
              <p>
                This workspace is planned for a future milestone. Your current
                media and editor settings remain available in the editor.
              </p>
              <button
                className="button button-secondary"
                onClick={() => setActivePage('image-editor')}
              >
                Back to image editor
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
