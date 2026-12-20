import { AppWindow } from '@phosphor-icons/react'
import { CardStage } from './CardStage'
import { OpenCard } from './OpenCard'
import { PhotoSorter } from './PhotoSorter'

const INSTALLERS = [
  ['Mac', '.dmg'],
  ['Windows', '.exe'],
  ['Linux', '.AppImage']
]

/** The feature visual for desktop apps: the app in its own window, its card and its installers. */
export const DesktopCard = (): React.JSX.Element => (
  <CardStage label="A photo sorting app open in its own window, with its card in the chat and installers for Mac, Windows and Linux">
    <PhotoSorter />
    <OpenCard
      icon={AppWindow}
      title="Your app"
      sub="Open in its own window"
      action="Show app"
      className="absolute top-[640px] left-[70px] w-[430px]"
    />
    <div className="absolute top-[640px] left-[540px] w-[390px] rounded-[14px] border border-(--am-line-strong) bg-(--am-ink) p-[14px]">
      <p className="text-[13.5px] text-(--am-faint)">Installers to share</p>
      <div className="mt-[10px] grid grid-cols-3 gap-[8px]">
        {INSTALLERS.map(([os, file]) => (
          <span key={os} className="rounded-[9px] bg-(--am-ink-3) px-[10px] py-[8px] text-[13.5px]">
            {os}
            <small className="block text-[12.5px] text-(--am-faint)">{file}</small>
          </span>
        ))}
      </div>
    </div>
  </CardStage>
)
