import { Check, Lock, MagnifyingGlass, Palette, X } from '@phosphor-icons/react'
import { CardStage } from './CardStage'
import { MiniStrada, type MiniPage } from './MiniStrada'
import { StillComposer } from './StillComposer'

const SCREENS: { page: MiniPage; name: string; picked: boolean }[] = [
  { page: 'home', name: 'Home', picked: true },
  { page: 'product', name: 'Product', picked: true },
  { page: 'sale', name: 'Sale', picked: false }
]

/** One screen to pick: its thumbnail, ringed and ticked when picked. */
function Screen({ page, name, picked }: (typeof SCREENS)[number]): React.JSX.Element {
  return (
    <div>
      <div className={`relative w-fit rounded-[10px] p-[3px] ${picked ? 'ring-2 ring-white' : ''}`}>
        <div className="overflow-hidden rounded-[7px]">
          <MiniStrada page={page} width={200} height={122} />
        </div>
        <span
          className={`absolute top-[10px] right-[10px] grid size-[22px] place-items-center rounded-full ${picked ? 'bg-white text-black' : 'border-2 border-white/80 bg-black/30'}`}
        >
          {picked && <Check className="size-[12px]" weight="bold" />}
        </span>
      </div>
      <b className="mt-[12px] block text-[16px] font-medium">{name}</b>
      <small className="block text-[14px] text-(--am-faint)">Desktop · 1440 wide</small>
    </div>
  )
}

/** The feature visual for bringing in a Figma design: the picker with two pages picked, above the chat box. */
export const FigmaCard = (): React.JSX.Element => (
  <CardStage
    fade="right"
    zoom={1.2}
    origin="left 55%"
    label="Forge's Figma picker with the Strada shop's pages, two picked, above the chat box"
  >
    <div className="absolute top-[70px] left-[40px] w-[911px] rounded-[20px] border border-(--am-line-strong) bg-(--am-ink-2) px-[27px] pt-[27px] pb-[27px]">
      <div className="flex items-center gap-[14px]">
        <span className="grid size-[36px] place-items-center rounded-[9px] bg-(--am-ink-3)">
          <Palette className="size-[18px]" />
        </span>
        <b className="flex-1 text-[21px] font-medium">Strada</b>
        <X className="size-[16px] text-(--am-muted)" />
      </div>
      <p className="mt-[17px] text-[15.5px] text-(--am-muted)">
        Pick the screens to build (up to 6). Forge gives the AI their layout, text, colours, fonts,
        images and icons.
      </p>
      <div className="mt-[15px] flex h-[40px] items-center gap-[10px] rounded-[10px] border border-(--am-line-strong) bg-(--am-ink) px-[14px] text-[16px] text-(--am-faint)">
        <MagnifyingGlass className="size-[16px]" />
        Search 4 screens
      </div>
      <div className="mt-[15px] flex items-center text-[16px]">
        <span className="rounded-[8px] bg-(--am-ink-3) px-[12px] py-[6px]">
          Website pages <span className="text-(--am-faint)">3</span>
        </span>
        <span className="px-[16px] text-(--am-muted)">Phone screens 1</span>
        <b className="ml-auto font-medium">2 picked</b>
      </div>
      <div className="mt-[13px] flex gap-[12px]">
        {SCREENS.map((s) => (
          <Screen key={s.name} {...s} />
        ))}
      </div>
      <div className="mt-[22px] flex items-center border-t border-(--am-line-strong) pt-[18px] text-[15px]">
        <Lock className="mr-[10px] size-[15px] text-(--am-faint)" />
        <span className="flex-1 text-(--am-faint)">
          Read on this Mac. Nothing is sent to Figma.
        </span>
        <span className="rounded-[10px] border border-(--am-line-strong) px-[15px] py-[8px]">
          Cancel
        </span>
        <span className="ml-[10px] rounded-[10px] bg-(--am-paper) px-[16px] py-[8px] font-medium text-(--am-ink)">
          Attach 2 screens
        </span>
      </div>
    </div>
    <div className="absolute top-[582px] left-[60px] origin-top-left scale-[1.41]">
      <StillComposer text="Make the banner a little calmer" />
    </div>
  </CardStage>
)
