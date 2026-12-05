import { contextBridge, ipcRenderer } from 'electron'
import type {
  ImageSaveRequest,
  ImageSaveResult,
  NativeMediaSelection,
} from '../src/types.js'

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
  selectMedia: (): Promise<NativeMediaSelection> =>
    ipcRenderer.invoke('dialog:open-media'),
  saveImage: (request: ImageSaveRequest): Promise<ImageSaveResult> =>
    ipcRenderer.invoke('dialog:save-image', request),
})
