import type { ForgeAPI } from './index'

declare global {
  interface Window {
    forge: ForgeAPI
  }
}

export {}
