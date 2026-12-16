import { Bell, FolderOpen, ClockCounterClockwise as History, Play } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Switch } from '@renderer/components/ui/switch'
import { COMPUTER, FILE_MANAGER } from '@renderer/lib/osWords'
import { FOUR_COLUMNS, SWITCH } from '../../lib/classes'
import { projectCount, tildePath } from '../../lib/project-list'
import { useAppSettingsForm } from '../../hooks/useAppSettingsForm'
import { useProjectsLocation } from '../../hooks/useProjectsLocation'
import { PageHeader } from '../layout/PageHeader'
import { SettingRow } from '../layout/SettingRow'
import { SettingsRows } from '../layout/SettingsRows'
import { SettingsTable } from '../layout/SettingsTable'
import { SubHeading } from '../layout/SubHeading'
import { ProjectTableRow } from './ProjectTableRow'

/** Projects: where they're saved, saving versions, starting the preview, notifications, and the list of them. */
export function ProjectsPage(): React.JSX.Element {
  const { folder, projects, revealProjectsFolder, revealProject } = useProjectsLocation()
  const { settings, save } = useAppSettingsForm()
  return (
    <>
      <PageHeader title="Projects">
        Where your work is kept and how Forge looks after it.
      </PageHeader>
      <SettingsRows>
        <SettingRow
          icon={FolderOpen}
          title="Where projects are saved"
          description="New projects get their own folder here."
          className="[&>[data-slot=item-actions]]:min-w-0 [&>[data-slot=item-actions]]:shrink [&>[data-slot=item-actions]]:gap-2"
        >
          <span
            title={folder ?? undefined}
            className="max-w-[260px] truncate rounded-[7px] border border-line bg-ink px-[10px] py-[6px] font-mono text-[13px] text-paper"
          >
            {folder ? tildePath(folder) : '…'}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="h-auto px-[10px] py-[5px] text-[13px]"
            onClick={revealProjectsFolder}
          >
            Show in {FILE_MANAGER}
          </Button>
        </SettingRow>
        <SettingRow
          icon={History}
          title="Save versions automatically"
          description="A version is saved after each change, so you can always go back."
        >
          <Switch
            aria-label="Save versions automatically"
            className={SWITCH}
            checked={settings.saveVersions}
            onCheckedChange={(on) => save({ saveVersions: on })}
          />
        </SettingRow>
        <SettingRow
          icon={Play}
          title="Start the preview automatically"
          description="Opens the live preview as soon as you open a project."
        >
          <Switch
            aria-label="Start the preview automatically"
            className={SWITCH}
            checked={settings.autoStartPreview}
            onCheckedChange={(on) => save({ autoStartPreview: on })}
          />
        </SettingRow>
        <SettingRow
          icon={Bell}
          title="Tell me when Forge is done"
          description="A notification when Forge finishes in a chat you aren't looking at."
        >
          <Switch
            aria-label="Tell me when Forge is done"
            className={SWITCH}
            checked={settings.notifyWhenDone}
            onCheckedChange={(on) => save({ notifyWhenDone: on })}
          />
        </SettingRow>
      </SettingsRows>
      {projects.length > 0 && (
        <>
          <SubHeading count={projectCount(projects.length)}>On this {COMPUTER}</SubHeading>
          <SettingsTable widths={FOUR_COLUMNS}>
            {projects.map((p) => (
              <ProjectTableRow key={p.id} project={p} onReveal={() => revealProject(p.id)} />
            ))}
          </SettingsTable>
        </>
      )}
    </>
  )
}
