import { contextBridge } from 'electron'

// What the window may ask of the main process, as window.api. Keep it small and specific:
// never hand the window Node, ipcRenderer or the file system itself.
const api = {
  platform: process.platform
}

export type Api = typeof api

contextBridge.exposeInMainWorld('api', api)
