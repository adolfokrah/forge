import { CaretRight, Sparkle } from '@phosphor-icons/react'
import { stradaPhoto } from '../../content/app-mock'
import { CardStage } from './CardStage'
import { EditedFiles } from './EditedFiles'
import { MiniStrada } from './MiniStrada'
import { StillComposer } from './StillComposer'

const TODO = ['Add the sale banner', 'Mark sale prices on the shoes', 'Check it on a phone']

/** The feature visual for describing a site in the chat: a request, Forge's work, and the page it made. */
export const DescribeCard = (): React.JSX.Element => (
  <CardStage
    fade="top"
    zoom={1.3}
    origin="center bottom"
    lift="8%"
    label="Forge's chat: a sale banner asked for with a photo, Forge's to-do list, the files it changed and a card that opens the page, above the message box"
  >
    <div className="absolute bottom-[11px] left-[317px] flex w-[367px] flex-col gap-[11px]">
      <div className="flex flex-col gap-[14px] px-[9px] text-[14px]">
        <div
          className="ml-auto h-[78px] w-[78px] rounded-[8px] border border-(--am-line-strong) bg-cover bg-center"
          style={{ backgroundImage: stradaPhoto('run-sunset.webp') }}
        />
        <div className="-mt-[6px] ml-auto max-w-[300px] rounded-[14px] bg-(--am-ink-3) px-[12px] py-[9px] leading-[1.45]">
          Add a summer sale banner above the shoes, with this photo
        </div>
        <p className="text-(--am-muted)">I’ll add a summer sale banner above the shoes.</p>
        <div className="rounded-[12px] border border-(--am-line-strong) px-[10px] py-[9px]">
          <div className="mb-[4px] flex justify-between text-[13px] text-(--am-faint)">
            <span>To-do</span>
            <span>3 of 3</span>
          </div>
          {TODO.map((t) => (
            <div
              key={t}
              className="flex items-center gap-[9px] py-[3px] text-(--am-faint) line-through"
            >
              <span className="size-3 rounded-full bg-(--am-faint)" />
              {t}
            </div>
          ))}
        </div>
        <span className="flex items-center gap-2 text-(--am-faint)">
          <Sparkle className="size-[15px]" />
          Checked it on a phone
        </span>
        <EditedFiles />
        <p className="leading-[1.55] text-(--am-muted)">
          Your shop now opens with a{' '}
          <b className="font-medium text-(--am-paper)">summer sale banner</b>: 25% off the Strada
          02, with a button to the sale. Sale prices show on each shoe.
        </p>
        <div className="overflow-hidden rounded-[12px] border border-(--am-line-strong) bg-(--am-ink-2)">
          <MiniStrada page="sale" width={349} height={130} />
          <div className="flex items-center px-[11px] py-[9px]">
            <span className="flex-1">
              <b className="block font-medium">Home</b>
              <small className="block text-[13px] text-(--am-faint)">/</small>
            </span>
            <span className="flex items-center gap-1 text-(--am-muted)">
              Open in the Preview <CaretRight className="size-3" />
            </span>
          </div>
        </div>
        <span className="flex gap-[11px] text-[13.5px] text-(--am-faint)">
          <span>Copy</span>
          <span>Retry</span>
          <span>1m ago</span>
        </span>
      </div>
      <StillComposer text="Make the banner a little calmer" />
    </div>
  </CardStage>
)
