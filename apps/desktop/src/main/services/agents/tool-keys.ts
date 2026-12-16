// Keys from the project's .env.local that the AI's command-line tools read from the
// environment: the video tool's media services (HeyGen, ElevenLabs) and Expo's build service
// (EAS, for mobile apps). They're there when those connectors are on.

/** The keys Forge passes to the AI's tools. */
export const TOOL_KEYS = ['HEYGEN_API_KEY', 'ELEVENLABS_API_KEY', 'EXPO_TOKEN'] as const

/** The tool keys that have a value in the project's settings. */
export function toolKeys(vars: { key: string; value: string }[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const v of vars)
    if ((TOOL_KEYS as readonly string[]).includes(v.key) && v.value.trim()) out[v.key] = v.value
  return out
}
