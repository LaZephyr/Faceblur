export {}

import type { NativeMediaSelection } from './types'

declare global {
  interface Window {
    electronAPI: {
      getAppVersion: () => Promise<string>
      selectMedia: () => Promise<NativeMediaSelection>
    }
  }
}
