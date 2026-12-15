import neonIcon from '@connectors/neon/icon.svg?url'
import { SidebarMenuButton, SidebarMenuItem } from '@renderer/components/ui/sidebar'
import { useSidebarNeon } from '../hooks/useSidebarNeon'
import { ROW } from '../lib/classes'

/** Neon in the sidebar, once the open project has it: its database, storage and accounts. */
export function SidebarNeonItem({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { hasNeon, neonOpen, openNeon } = useSidebarNeon(projectId)
  if (!hasNeon) return null
  return (
    <SidebarMenuItem>
      <SidebarMenuButton className={ROW} isActive={neonOpen} onClick={openNeon}>
        <img src={neonIcon} alt="" width={16} height={16} className="size-4 rounded" />
        Neon
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
