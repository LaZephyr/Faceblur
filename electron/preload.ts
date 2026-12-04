import { contextBridge, ipcRenderer } from 'electron'
import type { NativeMediaSelection } from '../src/types.js'

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
  selectMedia: (): Promise<NativeMediaSelection> =>
    ipcRenderer.invoke('dialog:open-media'),
})
