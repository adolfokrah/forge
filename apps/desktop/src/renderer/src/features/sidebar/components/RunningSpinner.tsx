/** The small ring on a chat whose AI reply is still being written; same as the chat's "Working". */
export function RunningSpinner({ title }: { title: string }): React.JSX.Element {
  return (
    <i
      title={title}
      role="status"
      aria-label={title}
      className="size-[12px] shrink-0 animate-spin rounded-full border-[1.5px] border-line border-t-paper motion-reduce:animate-none"
    />
  )
}
