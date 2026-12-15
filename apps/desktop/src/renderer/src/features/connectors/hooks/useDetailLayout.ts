import { useDefaultLayout } from 'react-resizable-panels'

/** The Connectors page's split between the list and the detail panel, remembered across launches. */
export function useDetailLayout(): ReturnType<typeof useDefaultLayout> {
  return useDefaultLayout({ id: 'forge.connectors', storage: localStorage })
}
