import type { ExportQuality } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Label } from '@renderer/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@renderer/components/ui/radio-group'
import { OPTION, OPTION_NOTE, OPTION_TITLE, RADIO } from '@renderer/lib/dialog-classes'
import { EXPORT_QUALITIES } from '../lib/constants'

/** Before exporting: the two qualities and the Export button (and what went wrong last time). */
export function ExportChoose({
  quality,
  onQuality,
  error,
  onExport
}: {
  quality: ExportQuality
  onQuality: (q: ExportQuality) => void
  error: string | null
  onExport: () => void
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2 p-[12px]">
      <RadioGroup
        value={quality}
        onValueChange={(v) => onQuality(v as ExportQuality)}
        aria-label="Quality"
        className="gap-1.5"
      >
        {EXPORT_QUALITIES.map((q) => (
          <Label key={q.id} className={OPTION}>
            <RadioGroupItem value={q.id} className={RADIO} />
            <span>
              <span className={OPTION_TITLE}>{q.title}</span>
              <span className={OPTION_NOTE}>{q.detail}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
      {error && <p className="text-[12.5px] text-destructive">{error}</p>}
      <Button className="h-9 w-full text-[14px] font-medium" onClick={onExport}>
        {error ? 'Try again' : 'Export video'}
      </Button>
    </div>
  )
}
