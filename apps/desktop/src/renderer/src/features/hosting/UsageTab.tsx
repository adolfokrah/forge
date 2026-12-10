import { useState } from 'react'
import type { BillingUsage, HostingPlan, UsageBill, UsageLine } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { TimeSeries } from './analytics/charts'

const money = (cents: number): string =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(cents / 100)
const num = (n: number): string => new Intl.NumberFormat().format(Math.round(n))
/** 2,400,000 → "2.4M"; small numbers stay whole. */
const short = (n: number): string =>
  new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
const day = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
const perMillion = (cents: number): string => `${money(cents)} per extra million`

const ITEMS: { key: 'requests' | 'cpuMs'; label: string; unit: string }[] = [
  { key: 'requests', label: 'Server requests', unit: '' },
  { key: 'cpuMs', label: 'Server time', unit: ' ms' }
]

/** Plan price plus the extra, as rows beside a big total (like a receipt). */
function Bill({
  title,
  bill,
  base,
  plan,
  totalLabel,
  extraSites
}: {
  title: string
  bill: UsageBill
  base: number
  plan: 'free' | 'pro'
  totalLabel: string
  /** Pro's additional sites this month (by the month's peak), when there are any. */
  extraSites?: { peak: number; billable: number; cents: number }
}): React.JSX.Element {
  const sitesCents = extraSites?.billable ? extraSites.cents : 0
  return (
    <section>
      <h3 className="usage-h">{title}</h3>
      <div className="usage-box">
        <div className="usage-rows">
          <div>
            <span>{plan === 'pro' ? 'Pro plan' : 'Free plan'}</span>
            <b>{money(base)}</b>
          </div>
          {ITEMS.map((it) => {
            const l = bill[it.key]
            return (
              <div key={it.key}>
                <span>
                  {it.label}
                  <small>
                    {short(l.used)}
                    {it.unit} of {short(l.included)}
                    {it.unit} included
                    {l.extra > 0 && plan === 'pro' && `, ${short(l.extra)}${it.unit} extra`}
                  </small>
                </span>
                <b>{money(l.cents)}</b>
              </div>
            )
          })}
          {extraSites && extraSites.billable > 0 && (
            <div>
              <span>
                Additional sites
                <small>
                  {extraSites.billable} × {money(extraSites.cents / extraSites.billable)}/month
                  (most live this month: {extraSites.peak})
                </small>
              </span>
              <b>{money(extraSites.cents)}</b>
            </div>
          )}
        </div>
        <div className="usage-total">
          <span>{totalLabel}</span>
          <b>{money(base + bill.cents + sitesCents)}</b>
        </div>
      </div>
    </section>
  )
}

/** Running total for the month against what the plan includes (dashed). */
function Cumulative({
  usage,
  item
}: {
  usage: BillingUsage
  item: (typeof ITEMS)[number]
}): React.JSX.Element {
  const values = usage.daily.reduce<number[]>(
    (acc, d) => [...acc, (acc.at(-1) ?? 0) + d[item.key]],
    []
  )
  const included = usage.allowance[item.key]
  return (
    <div className="usage-chart">
      <h4>
        {item.label}
        <span className="muted"> · running total this month</span>
      </h4>
      <TimeSeries
        height={160}
        labels={usage.daily.map((d) =>
          new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            timeZone: 'UTC'
          })
        )}
        series={[
          { name: `Used${item.unit}`, color: 'var(--chart-1)', values, area: true },
          {
            name: `Included${item.unit}`,
            color: 'var(--fg-muted)',
            values: values.map(() => included),
            dashed: true
          }
        ]}
      />
    </div>
  )
}

function Alert({ usage }: { usage: BillingUsage }): React.JSX.Element | null {
  const worst = ITEMS.map((it) => ({ it, l: usage.current[it.key] as UsageLine })).sort(
    (a, b) => b.l.used / b.l.included - a.l.used / a.l.included
  )[0]
  const share = worst.l.used / worst.l.included
  if (share < 0.8) return null
  const pct = Math.round(share * 100)
  return (
    <div className="callout billing-reason">
      <Icon name="warning" />
      <div>
        Your sites have used {pct}% of the {worst.it.label.toLowerCase()} your plan includes this
        month.{' '}
        {usage.plan === 'pro'
          ? `Anything above it costs ${perMillion(usage.current[worst.it.key].pricePerMillion)}, added to your next invoice.`
          : `If it goes over, sites with server code pause until ${day(usage.period.end)}. Pro includes 20× more.`}
      </div>
    </div>
  )
}

/** Pro: the most extra the person is willing to pay a month; sites pause when it's reached. */
function SpendingLimit({
  usage,
  onChanged
}: {
  usage: BillingUsage
  onChanged: () => void
}): React.JSX.Element {
  const [dollars, setDollars] = useState(usage.cap === null ? '' : String(usage.cap / 100))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const save = async (cents: number | null): Promise<void> => {
    setBusy(true)
    setError(null)
    const r = await window.forge.hosting.setCap(cents)
    setBusy(false)
    if (!r.success) return setError(r.error.message)
    if (cents === null) setDollars('')
    onChanged()
  }
  const value = Number(dollars)
  const valid = dollars.trim() !== '' && Number.isFinite(value) && value >= 0 && value <= 10_000
  return (
    <section>
      <h3 className="usage-h">Spending limit</h3>
      <div className="usage-limit">
        <p className="muted">
          {usage.cap === null
            ? 'No limit: extra usage is always billed. Set one to never pay more than you choose on top of your plan.'
            : `You pay at most ${money(usage.cap)} a month on top of your plan. If extra usage reaches it, sites with server code pause until the 1st.`}
        </p>
        <div className="usage-limit-row">
          <span className="muted">$</span>
          <input
            className="input"
            inputMode="decimal"
            placeholder="20"
            value={dollars}
            disabled={busy}
            aria-label="Monthly limit on extra charges, in dollars"
            onChange={(e) => setDollars(e.target.value.replace(/[^0-9.]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && valid && void save(Math.round(value * 100))}
          />
          <span className="muted">extra per month</span>
          <Button disabled={busy || !valid} onClick={() => void save(Math.round(value * 100))}>
            {usage.cap === null ? 'Set limit' : 'Update'}
          </Button>
          {usage.cap !== null && (
            <Button variant="secondary" disabled={busy} onClick={() => void save(null)}>
              Remove limit
            </Button>
          )}
        </div>
        {error && <div className="msg-error">{error}</div>}
      </div>
    </section>
  )
}

/** What the sites used this month, what it costs, and why. */
export function UsageTab({
  usage,
  plan,
  onUpgrade,
  onChanged
}: {
  usage: BillingUsage
  plan: HostingPlan | null
  onUpgrade: () => void
  /** Something changed (the spending limit): load usage again. */
  onChanged: () => void
}): React.JSX.Element {
  const base = usage.plan === 'pro' ? (plan?.plans.find((p) => p.id === 'pro')?.amount ?? 0) : 0
  const totalRequests = usage.sites.reduce((a, s) => a + (s.serverBytes ? s.requests : 0), 0)
  return (
    <>
      <p className="muted" style={{ margin: 0 }}>
        {day(usage.period.start)} to today. Starts again on {day(usage.period.end)}. Only visits
        that run your sites&apos; server code count (forms, sign-in, data); plain pages and images
        are always free.
      </p>

      {usage.paused.length > 0 && (
        <div className="callout billing-reason">
          <Icon name="warning" />
          <div>
            <b>{usage.paused.join(', ')}</b> {usage.paused.length > 1 ? 'are' : 'is'} paused until{' '}
            {day(usage.period.end)}. Visitors see a &quot;taking a short break&quot; page.{' '}
            {usage.pauseReason === 'cap' ? (
              <>
                Extra usage reached your spending limit. Raise or remove it below to bring them back
                now.
              </>
            ) : (
              <>
                Your sites used this month&apos;s free server allowance. Upgrade to Pro to bring{' '}
                {usage.paused.length > 1 ? 'them' : 'it'} back now.{' '}
                <Button className="btn-upgrade" onClick={onUpgrade}>
                  <Icon name="star-full" size={14} /> Choose Pro
                </Button>
              </>
            )}
          </div>
        </div>
      )}
      <Alert usage={usage} />

      <div className="usage-bills">
        <Bill
          title="This month so far"
          bill={usage.current}
          base={base}
          plan={usage.plan}
          totalLabel="So far"
          extraSites={usage.extraSites}
        />
        <Bill
          title="Estimated for the month"
          bill={usage.estimate}
          base={base}
          plan={usage.plan}
          totalLabel={`Estimated on ${day(usage.period.end)}`}
          extraSites={usage.extraSites}
        />
      </div>

      {usage.plan === 'pro' && (
        <SpendingLimit key={String(usage.cap)} usage={usage} onChanged={onChanged} />
      )}

      <section>
        <h3 className="usage-h">Details</h3>
        <div className="usage-charts">
          {ITEMS.map((it) => (
            <Cumulative key={it.key} usage={usage} item={it} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="usage-h">How it&apos;s worked out</h3>
        <table className="billing-table">
          <thead>
            <tr>
              <th />
              <th className="num">Used</th>
              <th className="num">Included</th>
              <th className="num">Extra</th>
              <th>Price</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((it) => {
              const l = usage.current[it.key]
              return (
                <tr key={it.key}>
                  <td>{it.label}</td>
                  <td className="num">
                    {num(l.used)}
                    {it.unit}
                  </td>
                  <td className="num">
                    {num(l.included)}
                    {it.unit}
                  </td>
                  <td className={cn('num', l.extra > 0 && 'bad')}>
                    {num(l.extra)}
                    {it.unit}
                  </td>
                  <td className="muted">
                    {usage.plan === 'pro' ? perMillion(l.pricePerMillion) : 'Never charged on Free'}
                  </td>
                  <td className="num">{money(l.cents)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      <section>
        <h3 className="usage-h">By site</h3>
        {usage.sites.length ? (
          <table className="billing-table">
            <thead>
              <tr>
                <th>Site</th>
                <th className="num">Server requests</th>
                <th className="num">Server time</th>
                <th className="num">Share</th>
                <th className="num">Errors</th>
              </tr>
            </thead>
            <tbody>
              {usage.sites.map((s) => {
                const counts = !!s.serverBytes
                return (
                  <tr key={s.name}>
                    <td>
                      <span className="billing-site">{s.name}</span>
                      {usage.paused.includes(s.name) && <span className="bad"> · paused</span>}
                    </td>
                    <td className="num">{counts ? num(s.requests) : '—'}</td>
                    <td className="num">
                      {!counts
                        ? '—'
                        : s.cpuMs < 1000
                          ? `${num(s.cpuMs)} ms`
                          : `${(s.cpuMs / 1000).toFixed(1)} s`}
                    </td>
                    <td className="num">
                      {!counts ? (
                        <span className="muted" title="No server code: free and unlimited.">
                          Free
                        </span>
                      ) : totalRequests ? (
                        `${Math.round((s.requests / totalRequests) * 100)}%`
                      ) : (
                        '0%'
                      )}
                    </td>
                    <td className={cn('num', s.errors > 0 && 'bad')}>{num(s.errors)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <p className="muted">No published sites yet.</p>
        )}
      </section>
    </>
  )
}
