import { phonePageHtml } from '@shared/phone-page-html'
import { cn } from '@renderer/lib/cn'
import { PHONE } from '../../lib/phone-scene'
import { QR } from '../../lib/phone-page-demo'

/**
 * Forge's own phone page (the very same HTML), with a QR-code-looking picture in it. It
 * slides left to make room once the phone is held up beside it.
 */
export function PhonePage({ roomForPhone }: { roomForPhone: boolean }): React.JSX.Element {
  return (
    <iframe
      title="Open on your phone"
      srcDoc={phonePageHtml({ qr: QR, url: PHONE.expoUrl, error: null })}
      tabIndex={-1}
      className={cn(
        'pointer-events-none block h-[680px] w-full border-0 transition-transform duration-500',
        roomForPhone && '-translate-x-[150px]'
      )}
    />
  )
}
