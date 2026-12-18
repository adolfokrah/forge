import { readFile } from 'fs/promises'
import { authFile } from '../agents/opencode/providers'

// The OpenRouter key the person connected in OpenCode, for making images (the person chose
// this over pasting a key into Forge). It's read here, on this computer, only to call
// OpenRouter for an image the AI was asked to make; never stored, logged or sent anywhere else.

/** The connected OpenRouter API key, or null when OpenRouter isn't connected in OpenCode. */
export async function openRouterKey(
  env: Record<string, string | undefined>
): Promise<string | null> {
  try {
    const auth = JSON.parse(await readFile(authFile(env), 'utf-8')) as Record<
      string,
      { type?: string; key?: unknown }
    >
    const entry = auth.openrouter
    return entry?.type === 'api' && typeof entry.key === 'string' && entry.key ? entry.key : null
  } catch {
    return null
  }
}
