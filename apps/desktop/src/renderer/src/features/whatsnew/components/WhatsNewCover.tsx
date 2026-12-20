import cover from '@renderer/assets/whats-new/projects.webp'

/** The sidebar card's picture: a still from the What's new video, the Projects page in the app. */
export function WhatsNewCover(): React.JSX.Element {
  return (
    <img
      src={cover}
      alt=""
      aria-hidden
      draggable={false}
      className="block aspect-[16/10] w-full rounded-[8px] border border-line object-cover object-left-top"
    />
  )
}
