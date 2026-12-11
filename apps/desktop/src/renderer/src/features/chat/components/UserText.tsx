import { Icon } from '@renderer/components/ui/Icon'
import { FOLD_CHARS } from '../lib/constants'
import { useUserText } from '../hooks/useUserText'

/** The user's words. A leading /skill shows as a chip; very long pastes fold. */
export function UserText({ text }: { text: string }): React.JSX.Element {
  const { open, setOpen } = useUserText()
  const m = text.match(/^\/([a-z0-9][a-z0-9-]*)(\s[\s\S]*)?$/)
  const body = m ? (m[2] ?? '').trim() : text
  const long = body.length > FOLD_CHARS || body.split('\n').length > 24
  return (
    <>
      {m && (
        <span className="skill-chip">
          <Icon name="mortar-board" size={12} />/{m[1]}
        </span>
      )}
      <div className={long && !open ? 'user-text folded' : 'user-text'}>{body}</div>
      {long && (
        <button type="button" className="link-btn" onClick={() => setOpen((o) => !o)}>
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </>
  )
}
