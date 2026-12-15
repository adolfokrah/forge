/** "+12 −3" in git's colours: added lines green, removed lines red. */
export function LineCounts({
  added,
  removed,
  className
}: {
  added: number
  removed: number
  className?: string
}): React.JSX.Element {
  return (
    <span className={`font-mono ${className ?? ''}`}>
      {added > 0 && <i className="text-diff-add-sign not-italic">+{added}</i>}
      {added > 0 && removed > 0 && ' '}
      {removed > 0 && <i className="text-diff-del-sign not-italic">−{removed}</i>}
    </span>
  )
}
