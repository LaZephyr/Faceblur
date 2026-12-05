export {}

import type {
  ImageSaveRequest,
  ImageSaveResult,
  NativeMediaSelection,
} from './types'

declare global {
  interface Window {
    electronAPI: {
      getAppVersion: () => Promise<string>
      selectMedia: () => Promise<NativeMediaSelection>
      saveImage: (request: ImageSaveRequest) => Promise<ImageSaveResult>
    }
  }
}
