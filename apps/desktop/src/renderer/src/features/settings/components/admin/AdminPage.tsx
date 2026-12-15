import { AdminStats } from '@renderer/features/admin/AdminStats'
import { PageHeader } from '../layout/PageHeader'

/** Settings › Admin, for Forge's admins: Forge's own numbers. */
export function AdminPage(): React.JSX.Element {
  return (
    <>
      <PageHeader title="Admin">Forge’s own numbers. Only Forge’s admins see this page.</PageHeader>
      <AdminStats />
    </>
  )
}
