import type { Api } from '../../preload'

declare global {
  interface Window {
    /** The main process's features (src/preload). Missing in a browser (Forge's preview). */
    api?: Api
  }
}
