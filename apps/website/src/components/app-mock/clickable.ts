/**
 * Props that make a box act as a button (for boxes that hold whole pages, which have their
 * own buttons: a <button> can't hold those).
 */
export function clickable(onClick: () => void, label: string): React.HTMLAttributes<HTMLDivElement> {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick,
    onKeyDown: (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      onClick()
    }
  }
}
