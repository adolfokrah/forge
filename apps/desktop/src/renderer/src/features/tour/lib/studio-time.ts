/** A time as the Motion editor shows it: "00:07". */
export function studioTime(seconds: number): string {
  const whole = Math.floor(seconds)
  const mm = String(Math.floor(whole / 60)).padStart(2, '0')
  const ss = String(whole % 60).padStart(2, '0')
  return `${mm}:${ss}`
}
