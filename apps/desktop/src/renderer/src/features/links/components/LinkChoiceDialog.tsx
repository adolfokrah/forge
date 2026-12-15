import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useLinkChoice } from '../hooks/useLinkChoice'
import { linkHost } from '../lib/link-choice'

/** "Open this link in Forge's browser or yours?", when a web link is clicked in Forge. */
export function LinkChoiceDialog(): React.JSX.Element | null {
  const { url, note, open, cancel } = useLinkChoice()
  const [remember, setRemember] = useState(false)
  if (!url)
    return note
      ? createPortal(
          <div className="link-note" role="status">
            {note}
          </div>,
          document.body
        )
      : null
  return createPortal(
    <div className="modal-overlay open" onClick={cancel}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="link-t"
        style={{ width: 440 }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && cancel()}
      >
        <div className="modal-head">
          <Icon name="link-external" size={20} />
          <h2 className="h2" id="link-t">
            Open {linkHost(url)}?
          </h2>
        </div>
        <div className="modal-body">
          <p className="link-url" title={url}>
            {url}
          </p>
          <label className="check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Don’t ask again
          </label>
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={cancel}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={() => open('external', remember)}>
            <Icon name="link-external" size={14} /> Your browser
          </Button>
          <Button autoFocus onClick={() => open('forge', remember)}>
            <Icon name="globe" size={14} /> Forge’s browser
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}
