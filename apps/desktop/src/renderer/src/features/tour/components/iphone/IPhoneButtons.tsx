/** The device's side buttons, as small raised slivers: action and volume on the left, power on the right. */
export function IPhoneButtons({ height }: { height: number }): React.JSX.Element {
  const at = (k: number): number => height * k
  const sliver =
    'absolute w-[3px] rounded-[2px] bg-[linear-gradient(90deg,#4a4a4f,#a9a9ae_45%,#5c5c61)]'
  return (
    <>
      <span className={`${sliver} -left-[3px]`} style={{ top: at(0.19), height: at(0.055) }} />
      <span className={`${sliver} -left-[3px]`} style={{ top: at(0.265), height: at(0.085) }} />
      <span className={`${sliver} -left-[3px]`} style={{ top: at(0.365), height: at(0.085) }} />
      <span className={`${sliver} -right-[3px]`} style={{ top: at(0.3), height: at(0.125) }} />
    </>
  )
}
