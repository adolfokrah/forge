import { Cpu, ArrowsClockwise as RefreshCw, TerminalWindow } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { Switch } from '@renderer/components/ui/switch'
import { COMPUTER } from '@renderer/lib/osWords'
import { SWITCH } from '../../lib/classes'
import { useAiHelpers } from '../../hooks/useAiHelpers'
import { useAppSettingsForm } from '../../hooks/useAppSettingsForm'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { AgentCard } from './AgentCard'
import { ModelSelect } from './ModelSelect'
import { VoiceSettingRow } from '@renderer/features/voice/components/VoiceSettingRow'

/** AI helpers: the AI apps on this computer, the model new chats start with, and looking again. */
export function AiHelpersPage(): React.JSX.Element {
  const { agents, checking, detect, def, usage, models, current, select } = useAiHelpers()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <PageHeader title="AI helpers">
        The AI apps Forge builds with. Each one uses the plan you already pay for, or OpenCode’s
        free models; Forge never charges for AI.
      </PageHeader>
      {agents ? (
        <div className="mb-[14px] flex flex-col gap-2">
          {agents.map((a) => (
            <AgentCard
              key={a.id}
              agent={a}
              isDefault={def?.id === a.id}
              usage={usage[a.id]}
              onCheck={detect}
            />
          ))}
        </div>
      ) : (
        <p className="mb-[14px] flex items-center gap-2 text-[13.5px] text-text-muted">
          <Spinner className="size-3.5" /> Looking for AI helpers on this {COMPUTER}…
        </p>
      )}
      <SettingsRows>
        <SettingRow
          title="AI model"
          icon={Cpu}
          description="What new chats start with. You can change it in any chat."
        >
          <ModelSelect models={models} current={current} onSelect={select} />
        </SettingRow>
        <VoiceSettingRow />
        <SettingRow
          title="Sign in inside Forge"
          icon={TerminalWindow}
          description={`When an AI's sign-in needs a terminal, it opens in Forge. Off: your ${COMPUTER}'s own terminal app.`}
        >
          <Switch
            aria-label="Sign in inside Forge"
            className={SWITCH}
            checked={settings.signInInForge}
            onCheckedChange={(on) => save({ signInInForge: on })}
          />
        </SettingRow>
        <SettingRow
          title="Check for AI helpers again"
          icon={RefreshCw}
          description="Installed one yourself, or signed in elsewhere? Forge looks again."
        >
          <Button variant="outline" size="sm" disabled={checking} onClick={detect}>
            {checking && <Spinner className="size-3" />}
            Check again
          </Button>
        </SettingRow>
      </SettingsRows>
    </>
  )
}
