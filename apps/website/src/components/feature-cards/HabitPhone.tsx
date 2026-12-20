import { CalendarCheck, Check, User, Users } from '@phosphor-icons/react'

const WEEK = [
  ['M', 12],
  ['T', 13],
  ['W', 14],
  ['T', 15],
  ['T', 16],
  ['F', 17],
  ['S', 18]
] as const
const TODAY: [string, string, boolean][] = [
  ['Morning run', '7:10', true],
  ['Read 10 pages', '8:30', true],
  ['Call grandma', '18:00', false]
]
const TABS = [
  { icon: CalendarCheck, name: 'Today' },
  { icon: Users, name: 'Friends' },
  { icon: User, name: 'Profile' }
]
const GREEN = '#1f8a5b'

/** The phone app Forge made, a habit tracker, in an iPhone drawn in HTML. */
export function HabitPhone(): React.JSX.Element {
  return (
    <div className="absolute top-[70px] left-[560px] h-[626px] w-[300px] rounded-[52px] border-[3px] border-[#5f5f61] bg-[#1b1b1d] p-[11px] shadow-[0_30px_80px_-30px_#000]">
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[40px] bg-[#f6f3ee] px-[22px] text-[#26231f]"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <div className="flex h-[52px] flex-none items-center justify-between pt-[4px] pl-[8px] text-[16px] font-semibold">
          9:41
          <span className="absolute top-[11px] left-1/2 h-[28px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-end gap-[2px]">
            {[4, 6, 8, 10].map((h) => (
              <span key={h} className="w-[3px] rounded-[1px] bg-[#26231f]" style={{ height: h }} />
            ))}
            <span className="ml-[5px] h-[11px] w-[22px] rounded-[3px] border-[1.5px] border-[#26231f] p-[1px]">
              <span className="block h-full w-[80%] rounded-[1px] bg-[#26231f]" />
            </span>
          </span>
        </div>
        <p className="mt-[16px] text-[13px] text-[#8a8580]">Tuesday, 16 December</p>
        <p className="mt-[2px] text-[25px] font-bold tracking-[-0.03em]">Good morning</p>
        <div className="mt-[12px] flex justify-between text-center">
          {WEEK.map(([d, n]) => (
            <span
              key={n}
              className={`w-[30px] rounded-[10px] py-[6px] ${n === 16 ? 'bg-[#26231f] text-white' : ''}`}
            >
              <small className={`block text-[11px] ${n === 16 ? '' : 'text-[#8a8580]'}`}>{d}</small>
              <b className="block text-[15px] font-semibold">{n}</b>
            </span>
          ))}
        </div>
        <div className="mt-[12px] rounded-[20px] bg-[linear-gradient(135deg,#2fa06e,#1e7a53)] px-[16px] py-[18px] text-white shadow-[0_14px_30px_-14px_#1e7a53]">
          <b className="block text-[32px] leading-none font-bold tracking-[-0.03em]">12 days</b>
          <small className="mt-[8px] block text-[13px] text-white/90">
            Your longest streak yet
          </small>
        </div>
        <p className="mt-[24px] text-[13px] text-[#8a8580]">Today</p>
        <div className="mt-[8px] flex flex-col gap-[8px]">
          {TODAY.map(([task, time, done]) => (
            <div
              key={task}
              className="flex h-[44px] items-center gap-[12px] rounded-[14px] bg-white px-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.05)]"
            >
              <span
                className="grid size-[20px] place-items-center rounded-full border-2 text-white"
                style={{ borderColor: GREEN, background: done ? GREEN : 'transparent' }}
              >
                {done && <Check className="size-[11px]" weight="bold" />}
              </span>
              <span className={`flex-1 text-[15px] ${done ? 'text-[#7a756f]' : ''}`}>{task}</span>
              <span className="text-[12px] text-[#8a8580]">{time}</span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 border-t border-black/8 pt-[10px] pb-[24px]">
          <div className="flex justify-around text-[11px]">
            {TABS.map(({ icon: I, name }, i) => (
              <span
                key={name}
                className="flex flex-col items-center gap-[3px]"
                style={{ color: i ? '#8a8580' : GREEN }}
              >
                <I className="size-[20px]" />
                {name}
              </span>
            ))}
          </div>
          <span className="absolute bottom-[8px] left-1/2 h-[3px] w-[110px] -translate-x-1/2 rounded-full bg-[#26231f]" />
        </div>
      </div>
    </div>
  )
}
