import { useHosting } from '../hooks/useHosting'
import { SiteRow } from './SiteRow'

/** Hosting & domains: every published site, with a way to manage its plan. */
export function Hosting(): React.JSX.Element {
  const { projects, pro } = useHosting()
  return (
    <>
      {projects.map((p) => (
        <SiteRow key={p.id} project={p} pro={pro} />
      ))}
      <p className="muted" style={{ fontSize: 12 }}>
        Sites appear here once you publish them with the Publish button in a project. Your plan,
        usage and invoices are under Billing.
      </p>
    </>
  )
}
