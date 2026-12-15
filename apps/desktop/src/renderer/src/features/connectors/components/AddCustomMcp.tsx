import { Plus } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'

/** The dashed "Add custom MCP server" row at the bottom of the list (frames: .own). */
export function AddCustomMcp({ onAdd }: { onAdd: () => void }): React.JSX.Element {
  return (
    <Item asChild variant="outline">
      <button
        type="button"
        className="w-full flex-none flex-nowrap gap-3 rounded-[12px] border-dashed border-line px-3 py-[10px] text-left text-text-muted hover:border-text-faint"
        onClick={onAdd}
      >
        <span className="grid size-8 flex-none place-items-center rounded-[8px] bg-ink-2 text-paper">
          <Plus className="size-4" />
        </span>
        <span className="min-w-0">
          <b className="block text-[14px] font-medium text-paper">Add custom MCP server</b>
          <small className="block text-[12.5px] text-text-faint">
            Connect a remote MCP server. The AI can use its tools in this project.
          </small>
        </span>
      </button>
    </Item>
  )
}
