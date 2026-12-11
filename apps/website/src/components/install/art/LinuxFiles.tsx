import { ICON } from './icon'

/** The two Linux files, with the AppImage picked. */
export function LinuxFiles(): React.JSX.Element {
  const doc = (name: string, on: boolean) => (
    <div className="grid justify-items-center">
      <span
        className={`relative grid h-[76px] w-[62px] place-items-center rounded-md border bg-gradient-to-b from-[#1f1f1f] to-[#141414] ${
          on ? 'border-brand shadow-[0_0_0_3px_rgb(59_155_255/0.18)]' : 'border-[#2c2c2c]'
        }`}
      >
        <span className="absolute -top-px -right-px size-4 rounded-bl bg-[linear-gradient(225deg,var(--color-ink)_50%,#2c2c2c_50%)]" />
        <img src={ICON} alt="" className="size-[34px] rounded-lg" />
      </span>
      <p className="mt-2.5 text-[12.5px] text-muted">{name}</p>
    </div>
  )
  return (
    <div className="flex gap-[34px]">
      {doc('Forge.AppImage', true)}
      {doc('forge.deb', false)}
    </div>
  )
}
