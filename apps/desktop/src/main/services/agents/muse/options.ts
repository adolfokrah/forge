import type { Effort, PermissionLevel } from '@shared/models'

/** One session option as ACP describes it (`configOptions` on `session/new`). */
export interface ConfigOption {
  id: string
  category?: string
  options?: { value: string }[]
}

/** Muse's approval modes, by how much Forge's person wants to be asked. */
export const MODE: Record<PermissionLevel, string> = {
  ask: 'promptUnmatched',
  auto: 'onRequest',
  skip: 'allowAll'
}

/** The session option and value that set the thinking level, if Muse offers one. */
export function effortOption(
  options: ConfigOption[] | undefined,
  effort: Effort | undefined
): { id: string; value: string } | null {
  if (!effort) return null
  const option = options?.find((o) => o.category === 'thought_level')
  if (!option?.options?.some((o) => o.value === effort)) return null
  return { id: option.id, value: effort }
}
