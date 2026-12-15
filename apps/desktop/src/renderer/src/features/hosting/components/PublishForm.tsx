import { Check as CheckIcon } from '@phosphor-icons/react'
import type { SiteDomain } from '@shared/models'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText
} from '@renderer/components/ui/input-group'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import {
  BODY,
  INPUT,
  INPUT_GROUP,
  INPUT_IN_GROUP,
  INPUT_PREFIX,
  LABEL,
  NEXT,
  OK_LINE,
  WARN
} from '@renderer/lib/dialog-classes'
import { dollars, ordinal } from '../lib/money'
import type { Check } from '../types'
import { SUFFIX } from '../lib/constants'
import type { AddressMode } from '../hooks/usePublishSite'
import { AddressChoice } from './AddressChoice'
import { DomainList } from './DomainList'

/** The publish form: the address, whether it's free, own domains, the price and progress. */
export function PublishForm({
  updating,
  name,
  setName,
  step,
  check,
  domains,
  extraSite,
  mode,
  setMode,
  domain,
  setDomain,
  isPro,
  openPlans
}: {
  updating: boolean
  name: string
  setName: (name: string) => void
  step: string | null
  check: Check
  domains: SiteDomain[]
  extraSite: { nth: number; price: number } | null
  mode: AddressMode
  setMode: (mode: AddressMode) => void
  domain: string
  setDomain: (domain: string) => void
  isPro: boolean
  openPlans: () => void
}): React.JSX.Element {
  return (
    <>
      <div>
        {!updating && (
          <>
            <Label htmlFor="pub-name" className={LABEL}>
              Site name
            </Label>
            <Input
              id="pub-name"
              className={INPUT}
              value={name}
              disabled={!!step}
              autoFocus={mode === 'free'}
              onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
            />
          </>
        )}
        <Label htmlFor="pub-address" className={cn(LABEL, !updating && NEXT)}>
          {mode === 'domain' && !updating ? 'Free address (forwards to your domain)' : 'Address'}
        </Label>
        <InputGroup className={INPUT_GROUP}>
          <InputGroupAddon className={INPUT_PREFIX}>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="pub-address"
            readOnly
            tabIndex={-1}
            className={INPUT_IN_GROUP}
            value={`${name}${SUFFIX}`}
          />
        </InputGroup>
        {!updating && check.state === 'checking' && (
          <div className={cn(OK_LINE, 'text-text-muted')}>Checking…</div>
        )}
        {!updating && check.state === 'ok' && (
          <div className={OK_LINE}>
            <CheckIcon aria-hidden className="mr-1 inline size-[13px]" weight="bold" />
            {check.reason ?? 'Available.'}
          </div>
        )}
        {!updating && check.state === 'bad' && (
          <div className={cn(OK_LINE, 'text-destructive')}>{check.reason}</div>
        )}
      </div>
      {!updating && (
        <AddressChoice
          mode={mode}
          setMode={setMode}
          domain={domain}
          setDomain={setDomain}
          isPro={isPro}
          disabled={!!step}
          openPlans={openPlans}
        />
      )}
      {updating && domains.length > 0 && (
        <div>
          <span className={LABEL}>Also on your own domain</span>
          <DomainList domains={domains} />
        </div>
      )}
      {updating && domains.length === 0 && (
        <div className={WARN}>
          <span aria-hidden>✦</span>
          <div>
            Want your own domain, like bakery.com or shop.bakery.com? Open the site menu (the arrow
            next to Live) and choose Your own domain.
          </div>
        </div>
      )}
      {extraSite && (
        <div className={WARN}>
          <span aria-hidden>$</span>
          <div>
            This is your {ordinal(extraSite.nth)} site. Each additional site is{' '}
            {dollars(extraSite.price)} a month, added to your next invoice.
          </div>
        </div>
      )}
      {step && (
        <p className={cn(BODY, 'flex items-center gap-2')}>
          <Spinner className="size-3.5" /> {step}
        </p>
      )}
    </>
  )
}
