import { createFileRoute } from '@tanstack/react-router'
import { InstallIntro } from '../components/install/InstallIntro'
import { OtherFiles } from '../components/install/OtherFiles'
import { StepCards } from '../components/install/StepCards'
import { SiteFooter } from '../components/site/SiteFooter'
import { SiteNav } from '../components/site/SiteNav'
import { STEPS } from '../content/install-steps'
import { useInstallGate } from '../hooks/useInstallGate'
import { useOs } from '../hooks/useOs'
import { validateSearch } from '../lib/install-search'
import type { Os } from '../lib/os'

export const Route = createFileRoute('/install')({
  validateSearch,
  head: () => ({
    meta: [
      { title: 'Install Forge' },
      { name: 'robots', content: 'noindex' },
      {
        name: 'description',
        content: 'How to install Forge on Mac, Windows and Linux. It takes about a minute.'
      }
    ]
  }),
  component: Install
})

function Install() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  // No system in the link: show the visitor's own (Mac until we know).
  const detected = useOs()
  const os: Os = search.os ?? detected ?? 'mac'
  const page = STEPS[os]
  const { started, allowed } = useInstallGate(search, navigate)

  if (!allowed) return null

  return (
    <>
      <SiteNav />
      <main className="px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <InstallIntro os={os} started={started} title={page.title} lead={page.lead} />
          <StepCards key={os} steps={page.steps} />
          <OtherFiles help={page.help} />
        </div>
      </main>
      <div className="mt-24">
        <SiteFooter />
      </div>
    </>
  )
}
