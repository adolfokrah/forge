import { useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { useCustomMcpAction, useCustomMcpList } from '@renderer/queries/customMcp'
import { AddMcpDialog } from './AddMcpDialog'
import { CustomMcpRow } from './CustomMcpRow'

/** "MCP servers" in the Connectors side list: the ones the person added, and Add. */
export function CustomMcpSection({ projectId }: { projectId: string }): React.JSX.Element {
  const { list, error } = useCustomMcpList(projectId)
  const action = useCustomMcpAction(projectId)
  const [adding, setAdding] = useState(false)
  return (
    <details className="cx-group" open>
      <summary>
        <Icon name="chevron-right" />
        MCP servers
        {!!list?.length && <span className="badge">{list.length}</span>}
      </summary>
      {list?.map((s) => (
        <CustomMcpRow
          key={s.id}
          s={s}
          busy={action.isPending}
          onSignIn={() => action.mutate({ id: s.id, action: 'sign-in' })}
          onRemove={() => action.mutate({ id: s.id, action: 'remove' })}
        />
      ))}
      {(error ?? action.error) && (
        <div className="msg-error" style={{ margin: '6px 16px' }}>
          {error ?? action.error?.message}
        </div>
      )}
      <button type="button" className="cx-add-mcp" onClick={() => setAdding(true)}>
        <Icon name="add" /> Add custom MCP server
      </button>
      {adding && <AddMcpDialog projectId={projectId} onClose={() => setAdding(false)} />}
    </details>
  )
}
