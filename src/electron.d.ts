export {}

declare global {
  interface Window {
    electronAPI: {
      getAppVersion: () => Promise<string>
      selectMedia: () => Promise<{
        name: string
        previewDataUrl?: string
      } | null>
    }
  }
}
