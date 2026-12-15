import { Spinner } from '@renderer/components/ui/spinner'
import { OPEN_ON_PHONE_STEPS } from '../lib/steps'

/**
 * The Preview for a phone app: a phone frame with the code that opens the app in Expo Go on
 * the person's own phone, and how.
 */
export function PhonePreview({
  qr,
  url,
  error
}: {
  qr: string | null
  url: string | null
  error: string | null
}): React.JSX.Element {
  return (
    <div className="grid flex-1 place-items-center overflow-auto p-6">
      <div className="relative h-[650px] w-[320px] shrink-0 rounded-[48px] bg-black p-[11px] shadow-[0_0_0_1px_var(--line-strong)]">
        <div className="relative flex size-full flex-col items-center gap-[18px] overflow-hidden rounded-[38px] bg-ink-2 px-[26px] pt-16 pb-7 text-center">
          <div className="absolute top-[10px] left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-black" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-3 px-2.5 py-[3px] text-[12px] text-text-muted">
            <span className="size-1.5 rounded-full bg-[#22c55e]" /> Your app is ready
          </span>
          <h3 className="text-[20px] leading-[1.3] font-medium tracking-[-0.01em] text-paper">
            Scan to open it on your phone
          </h3>
          <div className="grid size-[180px] flex-none place-items-center rounded-[16px] bg-white p-3">
            {qr ? (
              <img src={qr} alt={url ? `QR code for ${url}` : 'QR code'} className="size-full" />
            ) : error ? (
              <p className="text-[12.5px] text-[#444]">{error}</p>
            ) : (
              <Spinner className="text-[#444]" />
            )}
          </div>
          <ol className="flex w-full flex-col gap-[11px] text-left">
            {OPEN_ON_PHONE_STEPS.map((step, i) => (
              <li key={step} className="flex gap-2.5 text-[13px] text-text-muted">
                <span className="grid size-5 flex-none place-items-center rounded-full bg-ink-3 text-[11.5px] text-paper">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-auto text-[12px] text-text-faint">
            Keep your phone on the same Wi-Fi as this computer.
          </p>
        </div>
      </div>
    </div>
  )
}
