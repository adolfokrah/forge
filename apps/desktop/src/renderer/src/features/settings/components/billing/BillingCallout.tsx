import { Alert, AlertDescription } from '@renderer/components/ui/alert'

/** A note at the top of a Billing page (`.callout`): a white "!" and what to know. */
export function BillingCallout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <Alert className="mb-0 flex gap-[10px] rounded-[12px] border-line bg-ink-3 px-[14px] py-3 text-[12.5px] leading-[1.55] text-text-muted">
      <span
        aria-hidden
        className="mt-px grid size-[18px] shrink-0 place-items-center rounded-full bg-paper text-[11px] font-bold text-ink"
      >
        !
      </span>
      <AlertDescription className="block text-[12.5px] leading-[1.55] text-text-muted">
        {children}
      </AlertDescription>
    </Alert>
  )
}
