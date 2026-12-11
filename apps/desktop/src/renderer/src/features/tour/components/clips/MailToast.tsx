import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** The payoff: a contact form email arriving, like a notification from the mail app. */
export function MailToast({ shown }: { shown: boolean }): React.JSX.Element {
  return (
    <div className={cn('tour-mail', shown && 'on')} data-tour="mail">
      <span className="tour-mail-icon">
        <Icon name="mail" size={20} />
      </span>
      <div>
        <div className="tour-mail-top">
          <b>Mail</b>
          <span>now</span>
        </div>
        <b>New message from your website</b>
        <p>Maya Lindqvist: “Do you bake gluten-free bread on Saturdays? I’d love to order two.”</p>
      </div>
    </div>
  )
}
