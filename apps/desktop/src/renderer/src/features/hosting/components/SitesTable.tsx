import type { BillingUsage } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { num } from '../lib/usage-format'

/** "By site": each site's server requests, time, share and errors this month. */
export function SitesTable({ usage }: { usage: BillingUsage }): React.JSX.Element {
  const totalRequests = usage.sites.reduce((a, s) => a + (s.serverBytes ? s.requests : 0), 0)
  return (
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
  )
}
