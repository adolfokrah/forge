/** A quiet line across the chat where the next reply comes from another model. */
export function ModelSwitchLine({ label }: { label: string }): React.JSX.Element {
  return (
    <div
      role="separator"
      data-testid="model-switch"
      className="my-[6px] flex items-center gap-[12px] text-[12.5px] text-text-faint before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"
    >
      {label}
    </div>
  )
}
