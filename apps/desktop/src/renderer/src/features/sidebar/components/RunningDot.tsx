/** The green dot on a project or chat whose AI reply is still being written. */
export function RunningDot({ title }: { title: string }): React.JSX.Element {
  return (
    <span
      title={title}
      className="ml-auto size-[7px] shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_25%,transparent)]"
    />
  )
}
