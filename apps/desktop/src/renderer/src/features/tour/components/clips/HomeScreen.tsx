import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { TypedText } from '../app/TypedText'

const TEMPLATES = [
  { icon: 'package', label: 'Online store' },
  { icon: 'list-unordered', label: 'Food ordering' },
  { icon: 'globe', label: 'Landing page' },
  { icon: 'dashboard', label: 'Dashboard' },
  { icon: 'book', label: 'Blog' },
  { icon: 'account', label: 'Portfolio' }
]

/** Home, as the app shows it: "What do you want to build?" with the prompt being typed. */
export function HomeScreen({
  text,
  focused
}: {
  text: string
  focused: boolean
}): React.JSX.Element {
  return (
    <div className="center-page" style={{ paddingTop: 72 }}>
      <div className="home">
        <div>
          <h1 className="h1">What do you want to build?</h1>
          <p className="lede">
            Describe it in your own words. Forge builds it and you watch it come together.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className={cn('prompt-box', focused && 'tour-focused')} data-tour="home-prompt">
            <TypedText
              className="tour-textarea home"
              text={text}
              focused={focused}
              placeholder="A landing page for a coffee subscription called Brewline, with pricing and an FAQ…"
            />
            <div className="prompt-toolbar">
              <span className="icon-btn">
                <Icon name="add" />
              </span>
              <span className="spacer" />
              <span className="select">
                <BrandIcon family="claude" />
                Claude Opus 5.5
                <Icon name="chevron-down" size={12} />
              </span>
              <span className={cn('send-btn', !text && 'tour-idle')} data-tour="home-send">
                <Icon name="arrow-up" />
              </span>
            </div>
          </div>
          <div className="templates">
            {TEMPLATES.map((t) => (
              <span key={t.label} className="chip">
                <Icon name={t.icon} size={14} />
                {t.label}
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="list-head">
            <span className="section-label">Recent</span>
          </div>
          <div className="recent-row">
            <Icon name="folder" className="fi-folder" />
            <div style={{ minWidth: 0 }}>Portfolio</div>
            <span className="when">2 days ago</span>
          </div>
        </div>
      </div>
    </div>
  )
}
