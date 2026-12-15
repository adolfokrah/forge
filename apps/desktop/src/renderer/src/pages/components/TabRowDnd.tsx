import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useDndRoot } from '../hooks/useDndRoot'

/**
 * react-dnd for the pane's tab row only. Its HTML5 backend listens on this row rather than
 * the whole window, so dropping files on the chat isn't affected.
 */
export function TabRowDnd({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { root, setRoot } = useDndRoot()
  return (
    <div ref={setRoot} className="flex min-w-0 flex-[0_1_auto]">
      {root && (
        <DndProvider backend={HTML5Backend} options={{ rootElement: root }}>
          {children}
        </DndProvider>
      )}
    </div>
  )
}
