import {
  Browser,
  CaretDown,
  CaretRight,
  ChartLine,
  FilmSlate,
  Globe,
  Link,
  Prohibit
} from '@phosphor-icons/react'
import { MenuHead, MenuNote, MenuTileItem, PANE_MENU_LINE } from '../app-mock/PaneMenuParts'
import { CardStage } from './CardStage'
import { MiniStrada } from './MiniStrada'

const TABS = [
  { icon: Globe, name: 'Strada' },
  { icon: Browser, name: 'Design' },
  { icon: FilmSlate, name: 'Motion' }
]

/** The feature visual for publishing a site: the live shop in Forge's preview, and the Publish menu over it. */
export const PublishCard = (): React.JSX.Element => (
  <CardStage
    fade="left"
    zoom={1.25}
    origin="right 30%"
    label="Forge's Publish menu: the Strada shop is live at strada.forge-app.site, with changes ready to publish"
  >
    <div className="absolute top-[140px] left-[40px] h-[560px] w-[700px] overflow-hidden rounded-[14px] border border-(--am-line-strong) bg-(--am-ink-2)">
      <div className="flex h-[42px] items-center gap-[4px] px-[10px]">
        {TABS.map(({ icon: I, name }, i) => (
          <span
            key={name}
            className={`flex items-center gap-[8px] rounded-[8px] px-[12px] py-[7px] text-[14px] ${i ? 'text-(--am-muted)' : 'bg-(--am-ink-3)'}`}
          >
            <I className="size-[15px]" />
            {name}
          </span>
        ))}
      </div>
      <div className="mx-[10px] mb-[9px] flex h-[29px] items-center gap-[8px] rounded-[7px] border border-(--am-line) bg-(--am-ink) px-[10px] font-mono text-[13px] text-(--am-muted)">
        <Globe className="size-[14px]" />
        https://strada.forge-app.site
      </div>
      <MiniStrada page="home" width={700} height={480} />
    </div>
    <span className="absolute top-[60px] left-[823px] flex h-[43px] items-center gap-[9px] rounded-[12px] bg-(--am-paper) px-[15px] text-[18px] font-medium text-(--am-ink) shadow-[0_0_0_4px_rgb(255_255_255/0.2)]">
      <Globe className="size-[17px]" /> Publish <CaretDown className="size-[12px]" />
    </span>
    <div
      className="absolute top-[118px] left-[530px] w-[320px] origin-top-left rounded-[12px] border border-(--am-line) bg-(--am-card) p-[6px] shadow-[0_24px_60px_-16px_#000]"
      style={{ transform: 'scale(1.3)' }}
    >
      <MenuHead
        icon={Globe}
        title="strada.forge-app.site"
        sub={
          <>
            <span className="mr-[6px] inline-block size-[6px] rounded-full bg-(--am-brand) align-[1px]" />
            Live · published 2h ago
          </>
        }
        link="Open site"
      />
      <MenuNote title="Changes since the last publish">Your site doesn’t have them yet.</MenuNote>
      <div className="px-1 pt-1 pb-[2px]">
        <span className="grid h-9 w-full place-items-center rounded-[8px] bg-(--am-paper) text-[14px] font-medium text-(--am-ink)">
          Publish changes
        </span>
        <small className="mt-[6px] block text-center text-[12.5px] leading-[1.45] text-(--am-faint)">
          Put your latest changes live.
        </small>
      </div>
      <div className={PANE_MENU_LINE} />
      <MenuTileItem
        icon={ChartLine}
        title="Visitors"
        description="See who visits your site."
        trailing={<CaretRight className="size-[14px] text-(--am-faint)" />}
      />
      <MenuTileItem
        icon={Link}
        title="Your own domain"
        description="Use an address like yoursite.com"
        trailing={<CaretRight className="size-[14px] text-(--am-faint)" />}
      />
      <div className={PANE_MENU_LINE} />
      <MenuTileItem
        quiet
        icon={Prohibit}
        title="Take offline"
        description="Takes the site offline and frees its address."
      />
    </div>
  </CardStage>
)
