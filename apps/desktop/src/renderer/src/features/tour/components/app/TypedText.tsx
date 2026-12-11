import { cn } from '@renderer/lib/cn'

/** A text box's contents: what's typed so far with a caret, or the placeholder. */
export function TypedText({
  text,
  focused,
  placeholder,
  className
}: {
  text: string
  focused: boolean
  placeholder: string
  className?: string
}): React.JSX.Element {
  return (
    <div className={cn(className, !text && 'tour-placeholder')}>
      {text || (focused ? '' : placeholder)}
      {focused && <span className="tour-caret" />}
    </div>
  )
}
