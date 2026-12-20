import { FilmSlate, Play } from '@phosphor-icons/react'
import { stradaPhoto } from '../../content/app-mock'
import { CardStage } from './CardStage'
import { OpenCard } from './OpenCard'

/** The feature visual for videos made in Motion: the launch film playing, and the chat that asked for it. */
export const MotionCard = (): React.JSX.Element => (
  <CardStage
    fade="right"
    zoom={1.14}
    origin="left 60%"
    label="A launch film playing in Forge, with the request and its video card from the chat"
  >
    <div
      className="absolute top-[100px] left-[180px] h-[360px] w-[640px] overflow-hidden rounded-[10px] bg-cover bg-center"
      style={{ backgroundImage: stradaPhoto('run-bridge.webp') }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.55),rgb(0_0_0/0.1)_70%)]" />
      <div className="absolute top-[200px] left-[40px] text-white">
        <p className="text-[12px] font-semibold tracking-[0.32em] text-[#f0c24b]">STRADA AIR</p>
        <p className="mt-[8px] text-[52px] leading-none font-medium tracking-[-0.045em]">
          Run further.
        </p>
        <p className="mt-[14px] text-[15px] text-white/90">The lightest shoe we’ve ever made.</p>
      </div>
    </div>
    <div className="absolute top-[472px] left-[180px] flex w-[640px] items-center gap-[13px]">
      <span className="grid size-[30px] place-items-center rounded-full bg-white text-black">
        <Play className="size-[12px]" weight="fill" />
      </span>
      <span className="font-mono text-[13px] text-(--am-muted)">0:08 / 0:20</span>
      <span className="relative h-[4px] flex-1 rounded-full bg-(--am-ink-3)">
        <span className="absolute inset-y-0 left-0 w-[42%] rounded-full bg-(--am-brand)" />
      </span>
    </div>
    <div className="absolute top-[580px] left-[370px] w-[480px] rounded-[14px] border border-(--am-line-strong) bg-(--am-ink-2) p-[17px]">
      <p className="ml-auto w-fit rounded-[14px] bg-(--am-ink-3) px-[14px] py-[10px] text-[14px]">
        Make a 20-second launch film for the new Strada Air
      </p>
      <OpenCard
        icon={FilmSlate}
        title="Strada Air launch"
        sub="Video · 20 seconds"
        action="Open in Motion"
        className="mt-[13px]"
      />
    </div>
  </CardStage>
)
