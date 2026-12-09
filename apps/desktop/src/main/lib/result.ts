import type { IpcResult } from '@shared/ipc-types'

export function ok<T>(data: T): IpcResult<T> {
  return { success: true, data }
}

export function err<T>(message: string, code: string): IpcResult<T> {
  return { success: false, error: { message, code } }
}

/** Runs a handler body and converts any thrown error into an IpcResult. */
export async function toResult<T>(code: string, fn: () => Promise<T>): Promise<IpcResult<T>> {
  try {
    return ok(await fn())
  } catch (e) {
    // Errors can carry their own reason for the app to act on (e.g. 'upgrade').
    const own = (e as { forgeCode?: unknown }).forgeCode
    return err((e as Error).message, typeof own === 'string' ? own : code)
  }
}
