import type { ReactNode } from 'react'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot
} from '@renderer/components/ui/input-otp'
import { cn } from '@renderer/lib/cn'
import { CARD, CODE_BOX, FOOTER, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { useDeviceCodeSignIn } from './hooks/useDeviceCodeSignIn'
import { signInCodeBoxes } from './lib/sign-in-code'

/** One numbered step (frame: .stp2). */
function Step({ n, children }: { n: number; children: ReactNode }): React.JSX.Element {
  return (
    <div className="flex gap-2.5 py-1.5 text-[12.5px] leading-[1.6] text-text-muted">
      <b className="grid size-5 shrink-0 place-items-center rounded-full border border-line bg-ink-3 text-[11px] font-normal text-paper">
        {n}
      </b>
      {children}
    </div>
  )
}

/**
 * GitHub sign-in: shows the one-time code, opens github.com/login/device, and
 * closes by itself when GitHub confirms (the store listens for it).
 */
export function ConnectDialog(): React.JSX.Element | null {
  const { signIn, cancelSignIn, copied, copy, copyAndOpen } = useDeviceCodeSignIn()
  if (!signIn) return null
  const { value, halves } = signInCodeBoxes(signIn.userCode)

  return (
    <Dialog open onOpenChange={(open) => !open && cancelSignIn()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'gap-0 sm:max-w-[480px]')}>
        <DialogHead title="Connect GitHub" subtitle="So Forge can save your projects there." />
        <div className="mt-3.5">
          <Step n={1}>Click the button below. GitHub opens in your browser.</Step>
          <Step n={2}>Type this sign-in code there:</Step>
          <InputOTP
            value={value}
            maxLength={value.length}
            disabled
            aria-label="Sign-in code"
            containerClassName="mt-1.5 mb-1 justify-center gap-2 has-disabled:opacity-100"
          >
            <InputOTPGroup className="gap-2">
              {Array.from({ length: halves[0] }, (_, i) => (
                <InputOTPSlot key={i} index={i} className={CODE_BOX} />
              ))}
            </InputOTPGroup>
            {halves[1] > 0 && (
              <>
                <InputOTPSeparator className="h-0.5 w-3 bg-text-faint [&_svg]:hidden" />
                <InputOTPGroup className="gap-2">
                  {Array.from({ length: halves[1] }, (_, i) => (
                    <InputOTPSlot key={i} index={halves[0] + i} className={CODE_BOX} />
                  ))}
                </InputOTPGroup>
              </>
            )}
          </InputOTP>
          <div className="mt-1.5 flex justify-center">
            <Button
              variant="ghost"
              size="xs"
              className="h-auto px-1.5 py-0 text-[12px] font-normal text-text-muted"
              onClick={() => void copy()}
            >
              {copied ? 'Copied' : 'Copy code'}
            </Button>
          </div>
          <Step n={3}>Come back here. This closes by itself.</Step>
        </div>
        <DialogFooter className={cn(FOOTER, 'mt-[18px]')}>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY}>
              Cancel
            </Button>
          </DialogClose>
          <Button size="sm" className={PRIMARY} onClick={() => void copyAndOpen()}>
            Open GitHub
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
