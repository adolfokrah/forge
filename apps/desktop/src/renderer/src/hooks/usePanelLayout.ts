import { useDefaultLayout } from 'react-resizable-panels'

/** A resizable split's sizes, remembered across launches under `id`. */
export function usePanelLayout(id: string): ReturnType<typeof useDefaultLayout> {
  return useDefaultLayout({ id: `forge.${id}`, storage: localStorage })
}
