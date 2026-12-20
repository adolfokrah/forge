import { DeviceMobile } from '@phosphor-icons/react'
import { CardStage } from './CardStage'
import { HabitPhone } from './HabitPhone'
import { OpenCard } from './OpenCard'
import { QrCode } from './QrCode'

const STEPS = ['Install Expo Go', 'Scan the code with your camera', 'It updates as the AI works']

/** The feature visual for mobile apps: the QR code page, and the app on a phone. */
export const PhoneCard = (): React.JSX.Element => (
  <CardStage
    fade="left"
    zoom={1.22}
    origin="right 45%"
    label="A QR code that opens the app on a phone, beside a phone showing the app"
  >
    <div className="absolute top-[130px] left-[110px] flex w-[340px] flex-col items-center rounded-[22px] border border-(--am-line-strong) bg-(--am-ink-2) px-[24px] pt-[27px] pb-[28px]">
      <span className="flex items-center gap-[8px] rounded-full bg-(--am-ink-3) px-[11px] py-[4px] text-[13px] text-(--am-muted)">
        <span className="size-[6px] rounded-full bg-[#22c55e]" />
        Your app is ready
      </span>
      <p className="mt-[18px] text-[20px] tracking-[-0.01em]">Scan to open it on your phone</p>
      <span className="mt-[18px] rounded-[12px] bg-white p-[11px]">
        <QrCode size={146} />
      </span>
      <ol className="mt-[18px] flex w-full flex-col gap-[9px] px-[10px] text-[14px] text-(--am-muted)">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-[12px]">
            <span className="grid size-[19px] place-items-center rounded-full bg-(--am-ink-3) text-[11.5px] text-(--am-paper)">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
    <OpenCard
      icon={DeviceMobile}
      title="Your app"
      sub="It updates by itself in Expo Go"
      action="Open on your phone"
      className="absolute top-[640px] left-[110px] w-[420px]"
    />
    <HabitPhone />
  </CardStage>
)
