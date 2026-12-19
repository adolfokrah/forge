/**
 * Props that make a piece of the Strada shop work as a link in the live preview: focusable,
 * opened by a click or by Enter. Nothing (a still drawing) when there's nothing to open.
 */
export function linkTo(open?: () => void): React.HTMLAttributes<HTMLElement> {
  if (!open) return {}
  return {
    role: 'link',
    tabIndex: 0,
    onClick: open,
    onKeyDown: (e) => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      open()
    }
  }
}
