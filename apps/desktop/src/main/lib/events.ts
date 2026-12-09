import { BrowserWindow } from 'electron'
import type { IpcEvent, IpcEventMap } from '@shared/ipc-types'

/** Pushes a typed event to every open window. */
export function emit<E extends IpcEvent>(event: E, payload: IpcEventMap[E]): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) win.webContents.send(event, payload)
  }
}
