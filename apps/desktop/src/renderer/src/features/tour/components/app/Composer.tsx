import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { HERO_THUMB } from '../../lib/hero-thumb'
import { TypedText } from './TypedText'

/** The project's chat box, with the same toolbar as the app's. */
export function Composer({
  text,
  focused,
  attachment
}: {
  text: string
  focused: boolean
  /** A picked part of the page, shown as the attachment chip. */
  attachment: string | null
}): React.JSX.Element {
  return (
    <div className="composer">
      <div className={cn('prompt-box', focused && 'tour-focused')} data-tour="composer">
        {attachment && (
          <div className="attach-tray">
            <div className="ctx-chips">
              <span className="ctx-chip attach-chip">
                <img src={HERO_THUMB} alt="" />
                <Icon name="inspect" size={12} />
                <span className="attach-name">{attachment}</span>
              </span>
            </div>
          </div>
        )}
        <TypedText
          className="tour-textarea"
          text={text}
          focused={focused}
          placeholder="Ask for a change… (/ for skills and commands)"
        />
        <div className="prompt-toolbar">
          <span className="icon-btn">
            <Icon name="add" />
          </span>
          <span className="composer-opt">
            <Icon name="dashboard" size={14} />
            Balanced
          </span>
          <span className="composer-opt">
            <Icon name="checklist" size={14} />
          </span>
          <span className="spacer" />
          <span className="select">
            <BrandIcon family="claude" />
            Claude Opus 5.5
            <Icon name="chevron-down" size={12} />
          </span>
          <span className={cn('send-btn', !text && 'tour-idle')} data-tour="send">
            <Icon name="arrow-up" />
          </span>
        </div>
      </div>
    </div>
  )
}
