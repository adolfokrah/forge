import type { ArtifactComponent } from '@shared/models'
import {
  Cube as Box,
  FileMagnifyingGlass as FileSearch,
  ChatTeardrop as MessageSquare,
  LinkBreak as Unlink
} from '@phosphor-icons/react'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { PANEL_NOTE, SELECT } from '../lib/classes'
import type { Instance } from '../types'
import { InstanceProp } from './InstanceProp'
import { PanelHeader } from './PanelHeader'

/** A component selected in a frame: its variant and properties, like a design tool. */
export function InstancePanel({
  inst,
  component,
  onSet,
  onGoTo,
  onDetach,
  onChat,
  onBack
}: {
  inst: Instance
  component: ArtifactComponent | undefined
  onSet: (attr: string, value: string | null) => void
  onGoTo: () => void
  onDetach: () => void
  onChat: () => void
  onBack: () => void
}): React.JSX.Element {
  const variants = component?.variants ?? []
  return (
    <>
      <PanelHeader
        icon={<Box />}
        title={component?.title ?? inst.name}
        closeTitle="Back to the frame"
        onClose={onBack}
      />
      <p className={PANEL_NOTE}>
        {`<c-${inst.name}>`}
        {component?.source ? ` · ${component.source}` : ''}
      </p>
      {!component && (
        <Alert variant="destructive" className="text-[13px]">
          <AlertDescription>
            This component is gone. Detach it to keep what it shows.
          </AlertDescription>
        </Alert>
      )}
      {variants.length > 1 && (
        <label className="flex flex-col gap-1 text-[12.5px] text-text-faint">
          Variant
          <Select
            value={inst.attrs.variant ?? variants[0]}
            onValueChange={(v) => onSet('variant', v === variants[0] ? null : v)}
          >
            <SelectTrigger className={SELECT}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {variants.map((v) => (
                <SelectItem key={v} value={v}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      )}
      {(component?.props ?? []).map((p) => (
        <InstanceProp
          key={`${inst.frame}-${inst.index}-${p}`}
          name={p}
          value={inst.attrs[p]}
          fallback={component?.defaults[p] ?? ''}
          onSet={(v) => onSet(p, v)}
        />
      ))}
      <div className="flex flex-col gap-1.5">
        <Button variant="outline" size="sm" onClick={onGoTo} disabled={!component}>
          <FileSearch className="size-3.5" /> Go to main component
        </Button>
        <Button variant="outline" size="sm" onClick={onChat}>
          <MessageSquare className="size-3.5" /> Add to chat
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onDetach}
          title="Make it plain HTML in this frame only"
        >
          <Unlink className="size-3.5" /> Detach
        </Button>
      </div>
      <p className={PANEL_NOTE}>
        Changes to the main component show up in every frame that uses it.
      </p>
    </>
  )
}
