import { app, BrowserWindow, dialog, ipcMain, nativeImage } from 'electron'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  ImageExportFormat,
  ImageSaveRequest,
  NativeMediaSelection,
} from '../src/types.js'

const currentDirectory = dirname(fileURLToPath(import.meta.url))
const preloadPath = join(currentDirectory, 'preload.mjs')
const rendererPath = resolve(currentDirectory, '../dist/index.html')
const devServerUrl = process.env.VITE_DEV_SERVER_URL

function isTrustedRendererUrl(candidate: string): boolean {
  if (!URL.canParse(candidate)) {
    return false
  }

  const candidateUrl = new URL(candidate)

  if (devServerUrl) {
    return candidateUrl.origin === new URL(devServerUrl).origin
  }

  return (
    candidateUrl.protocol === 'file:' &&
    fileURLToPath(candidateUrl) === rendererPath
  )
}

function getTrustedWindow(
  event: Electron.IpcMainInvokeEvent,
): BrowserWindow {
  const { senderFrame } = event
  const window = BrowserWindow.fromWebContents(event.sender)

  if (
    !window ||
    !senderFrame ||
    senderFrame !== event.sender.mainFrame ||
    !isTrustedRendererUrl(senderFrame.url)
  ) {
    throw new Error('Rejected IPC request from an untrusted renderer.')
  }

  return window
}

function createWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    if (!isTrustedRendererUrl(navigationUrl)) {
      event.preventDefault()
    }
  })

  const loadRenderer = devServerUrl
    ? mainWindow.loadURL(devServerUrl)
    : mainWindow.loadFile(rendererPath)

  void loadRenderer.catch((error: unknown) => {
    console.error('Failed to load the renderer:', error)
    mainWindow.destroy()
    app.quit()
  })

  return mainWindow
}

app.whenReady()
  .then(() => {
    ipcMain.handle('app:get-version', (event) => {
      getTrustedWindow(event)
      return app.getVersion()
    })

    ipcMain.handle(
      'dialog:open-media',
      async (event): Promise<NativeMediaSelection> => {
        const window = getTrustedWindow(event)
        const result = await dialog.showOpenDialog(window, {
          properties: ['openFile'],
          filters: [
            {
              name: 'Media',
              extensions: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'webm'],
            },
          ],
        })

        const filePath = result.filePaths[0]
        if (result.canceled || !filePath) return { status: 'cancelled' }

        const extension = extname(filePath).toLowerCase()
        const imageMimeTypes: Record<string, string> = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.webp': 'image/webp',
        }
        const mimeType = imageMimeTypes[extension]
        const name = basename(filePath)
        if (!mimeType) {
          if (['.mp4', '.mov', '.webm'].includes(extension)) {
            return { status: 'selected', media: { name, kind: 'video' } }
          }
          return {
            status: 'error',
            message: 'The selected file type is not supported.',
          }
        }

        const imageBuffer = await readFile(filePath)
        const image = nativeImage.createFromBuffer(imageBuffer)
        const { width, height } = image.getSize()
        if (image.isEmpty() || width === 0 || height === 0) {
          return {
            status: 'error',
            message: 'The selected file is not a valid supported image.',
          }
        }

        return {
          status: 'selected',
          media: {
            name,
            kind: 'image',
            previewDataUrl: `data:${mimeType};base64,${imageBuffer.toString('base64')}`,
            width,
            height,
          },
        }
      },
    )

    ipcMain.handle('dialog:save-image', async (event, request: ImageSaveRequest) => {
      const window = getTrustedWindow(event)
      const extensions: Record<ImageExportFormat, string> = {
        png: 'png',
        jpeg: 'jpg',
        webp: 'webp',
      }
      if (
        !request ||
        typeof request.format !== 'string' ||
        !Object.hasOwn(extensions, request.format) ||
        typeof request.suggestedName !== 'string' ||
        !(request.data instanceof Uint8Array) ||
        request.data.byteLength === 0 ||
        request.data.byteLength > 512 * 1024 * 1024
      ) {
        throw new Error('The image export data or format is invalid.')
      }

      const extension = extensions[request.format]
      const safeName = [...basename(request.suggestedName)]
        .map((character) => {
          const code = character.charCodeAt(0)
          return /[<>:"/\\|?*]/.test(character) || code < 32 ? '_' : character
        })
        .join('')
      const baseName = safeName.replace(/\.[^.]+$/, '') || 'image-blurred'
      const result = await dialog.showSaveDialog(window, {
        defaultPath: `${baseName}.${extension}`,
        filters: [
          {
            name: request.format.toUpperCase(),
            extensions: [extension],
          },
        ],
      })
      if (result.canceled || !result.filePath) return { status: 'cancelled' as const }

      try {
        await writeFile(result.filePath, request.data, { flag: 'wx' })
      } catch (error) {
        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'EEXIST'
        ) {
          throw new Error(
            'A file already exists at this destination. Choose a new filename; existing files are never overwritten.',
            { cause: error },
          )
        }
        throw error
      }
      return { status: 'saved' as const }
    })

    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
      }
    })
  })
  .catch((error: unknown) => {
    console.error('Failed to initialize the Electron application:', error)
    app.quit()
  })

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
