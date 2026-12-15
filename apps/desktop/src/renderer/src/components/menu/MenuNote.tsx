/** The boxed status line in the pane's Save and Publish menus (frames: .chg). */
export function MenuNote({
  title,
  children
}: {
  title: string
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="mx-1 mb-[6px] rounded-[9px] border border-line bg-ink px-[10px] py-[9px]">
      <b className="block text-[12.5px] font-medium text-paper">{title}</b>
      {children && (
        <small className="block text-[11.5px] leading-[1.45] text-text-faint">{children}</small>
      )}
    </div>
  )
}
