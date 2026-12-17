// An SDK harness's conversations, kept by Forge (a model API remembers nothing between
// calls): one JSON file per conversation in the harness's data folder.

import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import type { SdkMessage } from './types'

/** Only ids Forge made (UUIDs): a saved id can't point anywhere else on disk. */
const SAFE_ID = /^[0-9a-f-]{36}$/

const file = (dir: string, id: string): string => join(dir, 'sdk-sessions', `${id}.json`)

/** A saved conversation, or null when there's none (or it can't be read). */
export async function loadSession(
  dir: string,
  id: string | undefined
): Promise<SdkMessage[] | null> {
  if (!id || !SAFE_ID.test(id)) return null
  try {
    const messages = JSON.parse(await readFile(file(dir, id), 'utf-8')) as unknown
    return Array.isArray(messages) ? (messages as SdkMessage[]) : null
  } catch {
    return null
  }
}

/** Saves a conversation under its id. */
export async function saveSession(dir: string, id: string, messages: SdkMessage[]): Promise<void> {
  if (!SAFE_ID.test(id)) return
  await mkdir(join(dir, 'sdk-sessions'), { recursive: true })
  await writeFile(file(dir, id), JSON.stringify(messages))
}
