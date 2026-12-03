import { useEffect, useRef, useState } from 'react'
import { Sidebar, type NavigationPage } from './components/Sidebar'
import { Toolbar } from './components/Toolbar'
import { Dashboard } from './pages/Dashboard'
import { ImageEditor } from './pages/ImageEditor'
import { VideoEditor } from './pages/VideoEditor'
import type { MediaAsset } from './types'
import './App.css'

const mediaExtensions = new Set([
  'jpg',
  'jpeg',
  'png',
  'mp4',
  'mov',
  'webm',
])

function getMediaKind(filename: string): MediaAsset['kind'] | null {
  const extension = filename.split('.').pop()?.toLowerCase()
  if (!extension || !mediaExtensions.has(extension)) return null
  return ['mp4', 'mov', 'webm'].includes(extension) ? 'video' : 'image'
}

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

  function setImportedFile(file: File) {
    const kind = getMediaKind(file.name)
    if (!kind) {
      setImportError('Choose a JPG, JPEG, PNG, MP4, MOV, or WebM file.')
      return
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const source = URL.createObjectURL(file)
    objectUrlRef.current = source
    setMedia({ name: file.name, kind, source })
    setImportError('')
    setActivePage(kind === 'image' ? 'image-editor' : 'video-editor')
  }

  async function importMedia() {
    setImportError('')

    if (!window.electronAPI) {
      fileInputRef.current?.click()
      return
    }

    try {
      const selectedMedia = await window.electronAPI.selectMedia()
      if (!selectedMedia) return

      const kind = getMediaKind(selectedMedia.name)
      if (!kind) {
        setImportError('The selected file type is not supported.')
        return
      }

      setMedia({
        name: selectedMedia.name,
        kind,
        source: selectedMedia.previewDataUrl ?? '',
      })
      setActivePage(kind === 'image' ? 'image-editor' : 'video-editor')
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
          accept=".jpg,.jpeg,.png,.mp4,.mov,.webm"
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
