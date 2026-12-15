import { OptionCard } from '@renderer/components/dialog/OptionCard'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
import { RadioGroup } from '@renderer/components/ui/radio-group'
import { cn } from '@renderer/lib/cn'
import { INPUT, LABEL, NOTE, SECONDARY, WARN } from '@renderer/lib/dialog-classes'
import type { AddressMode } from '../hooks/usePublishSite'

/** For a new site: its free address, or straight onto the person's own domain (Pro). */
export function AddressChoice({
  mode,
  setMode,
  domain,
  setDomain,
  isPro,
  disabled,
  openPlans
}: {
  mode: AddressMode
  setMode: (mode: AddressMode) => void
  domain: string
  setDomain: (domain: string) => void
  isPro: boolean
  disabled: boolean
  openPlans: () => void
}): React.JSX.Element {
  return (
    <div>
      <RadioGroup
        aria-label="Where the site goes"
        value={mode}
        onValueChange={(v) => setMode(v as AddressMode)}
        disabled={disabled}
      >
        <OptionCard
          value="domain"
          title="Your own domain"
          note={
            isPro ? 'Like bakery.com or shop.bakery.com.' : 'Your own domain is part of Forge Pro.'
          }
          end={
            !isPro && (
              <Badge
                variant="outline"
                className="ml-auto self-center bg-ink-2 px-3 py-1 text-[11px] text-text-muted"
              >
                Pro
              </Badge>
            )
          }
        />
      </RadioGroup>
      {mode === 'domain' && (
        <div className="mt-3 pl-[26px]">
          <Label htmlFor="pub-domain" className={LABEL}>
            Your domain
          </Label>
          <Input
            id="pub-domain"
            className={INPUT}
            value={domain}
            disabled={disabled}
            autoFocus
            placeholder="bakery.com or shop.bakery.com"
            onChange={(e) => setDomain(e.target.value)}
          />
          {isPro ? (
            <small className={NOTE}>
              Use your main domain (bakery.com) or a subdomain (shop.bakery.com). Forge publishes
              the site, then shows the two records to add where you bought the domain. The free
              address forwards to your domain once it is live.
            </small>
          ) : (
            <div className={cn(WARN, 'mt-2.5 items-center')}>
              <span className="flex-1">Your own domain is part of Forge Pro.</span>
              <Button variant="outline" size="sm" className={SECONDARY} onClick={openPlans}>
                See plans
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            size="xs"
            className="mt-2 h-auto px-0 py-0 text-[12px] font-normal hover:bg-transparent"
            disabled={disabled}
            onClick={() => setMode('free')}
          >
            Just the free address
          </Button>
        </div>
      )}
    </div>
  )
}
