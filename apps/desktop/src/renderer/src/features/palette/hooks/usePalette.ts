import { useMemo } from 'react'
import { useCommands } from './useCommands'
import { usePaletteList } from './usePaletteList'
import { usePaletteShortcuts } from './usePaletteShortcuts'
import { useProjectCommands } from './useProjectCommands'

/** The palette: every command and project, its shortcuts, and what is listed and run. */
export function usePalette(): ReturnType<typeof usePaletteList> {
  const commands = useCommands()
  usePaletteShortcuts(commands)
  const projects = useProjectCommands()
  const all = useMemo(() => [...commands, ...projects], [commands, projects])
  return usePaletteList(all)
}
