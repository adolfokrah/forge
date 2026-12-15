// The media services' keys the video tool reads from the environment (HeyGen voices,
// presenters and music; ElevenLabs voices). They live in the project's .env.local when the
// HeyGen or ElevenLabs connector is on.

/** The keys Forge passes to the AI for its video tools. */
export const MEDIA_KEYS = ['HEYGEN_API_KEY', 'ELEVENLABS_API_KEY'] as const

/** The media keys that have a value in the project's settings. */
export function mediaKeys(vars: { key: string; value: string }[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const v of vars)
    if ((MEDIA_KEYS as readonly string[]).includes(v.key) && v.value.trim()) out[v.key] = v.value
  return out
}
