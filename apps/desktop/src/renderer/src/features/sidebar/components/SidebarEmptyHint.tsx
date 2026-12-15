/** The sidebar before the first project: where projects and their chats will appear. */
export function SidebarEmptyHint(): React.JSX.Element {
  return (
    <div className="mx-[9px] mt-0.5 rounded-[10px] border border-dashed border-[color-mix(in_srgb,var(--paper)_12%,var(--line))] px-3 py-3.5 text-[12px] leading-[1.55] text-text-faint">
      <b className="block font-medium text-text-muted">No projects yet</b>
      Describe what you want to make and Forge starts your first project here. Its chats will sit
      underneath.
    </div>
  )
}
