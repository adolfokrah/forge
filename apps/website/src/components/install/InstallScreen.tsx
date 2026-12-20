import { STEPS } from '../../content/install-steps'
import { useInstallGate } from '../../hooks/useInstallGate'
import { useInstallSearch } from '../../hooks/useInstallSearch'
import { useOs } from '../../hooks/useOs'
import type { Os } from '../../lib/os'
import { InstallIntro } from './InstallIntro'
import { OtherFiles } from './OtherFiles'
import { StepCards } from './StepCards'

/**
 * The install page's content: starts the download it was sent for, then shows the steps
 * for that system. Runs in the browser only, since it depends on the address and the tab.
 */
export function InstallScreen(): React.JSX.Element | null {
  const { search, replace } = useInstallSearch()
  // No system in the link: show the visitor's own (Mac until we know).
  const detected = useOs()
  const os: Os = search.os ?? detected ?? 'mac'
  const page = STEPS[os]
  const { started, allowed } = useInstallGate(search, replace)

  if (!allowed) return null

  return (
    <>
      <InstallIntro
        os={os}
        started={started}
        title={page.title}
        lead={page.lead}
        onPickOs={(o) => replace({ os: o })}
      />
      <StepCards key={os} steps={page.steps} />
      <OtherFiles help={page.help} />
    </>
  )
}
