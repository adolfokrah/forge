import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { COMPUTER } from '@renderer/lib/osWords'
import { useFinishOnboarding } from './hooks/useFinishOnboarding'
import { useSetupChecks } from './hooks/useSetupChecks'
import { missingList } from './lib/setup-copy'
import { AgentRow } from './components/AgentRow'
import { CheckingRow } from './components/CheckingRow'
import { SetupCallout } from './components/SetupCallout'
import { SetupFooter } from './components/SetupFooter'
import { SetupSection } from './components/SetupSection'
import { ToolRow } from './components/ToolRow'
import { UsageStatsField } from './components/UsageStatsField'

/** Setup ("Welcome to Forge"): checks this computer has the tools and an AI, and installs what's missing. */
export function SetupView(): React.JSX.Element {
  const { agents, tools, checking, error, ready, complete, recheck } = useSetupChecks()
  const { finish } = useFinishOnboarding()

  return (
    <div className="h-full w-full overflow-auto bg-ink bg-[radial-gradient(ellipse_55%_35%_at_50%_0%,color-mix(in_srgb,var(--paper)_5%,transparent),transparent_70%)] pb-10 text-[14px]">
      <div className="mx-auto flex w-[720px] max-w-[calc(100%-32px)] flex-col gap-5 pt-[62px]">
        <header className="flex items-center gap-4">
          <img src={logo} width={48} height={48} alt="Forge" className="size-12 shrink-0" />
          <div>
            <h1 className="text-[30px] leading-[1.1] font-normal tracking-[-0.03em] text-paper">
              Welcome to Forge
            </h1>
            <p className="mt-1 max-w-[60ch] text-[15px] leading-[1.55] text-text-muted">
              Build websites and apps by chatting. Let’s check this {COMPUTER} has what Forge needs.
              Anything missing installs with one click.
            </p>
          </div>
        </header>

        <SetupSection
          title="Build tools"
          action={
            <Button
              variant="ghost"
              className="h-auto gap-1.5 p-0 text-[13px] has-[>svg]:px-0 font-normal text-text-muted hover:bg-transparent hover:text-paper"
              onClick={recheck}
            >
              <Icon name="refresh" spin={checking} className="size-3" /> Check again
            </Button>
          }
        >
          {!tools ? (
            <CheckingRow label={`Checking this ${COMPUTER}…`} />
          ) : (
            tools.map((t) => <ToolRow key={t.id} tool={t} />)
          )}
        </SetupSection>

        <SetupSection title="AI helpers">
          {!agents ? (
            <CheckingRow label="Checking AI helpers…" />
          ) : (
            agents.map((a) => <AgentRow key={a.id} agent={a} isDefault={a.id === ready?.id} />)
          )}
        </SetupSection>
        {error && <p className="-mt-3 text-[13px] text-destructive">Couldn’t check: {error}</p>}

        <SetupCallout />
        <UsageStatsField />
        <SetupFooter
          missing={tools && agents ? missingList(tools, !!ready) : []}
          complete={complete}
          onContinue={finish}
        />
      </div>
    </div>
  )
}
