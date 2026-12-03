import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
  selectMedia: (): Promise<{ name: string; previewDataUrl?: string } | null> =>
    ipcRenderer.invoke('dialog:open-media'),
})
