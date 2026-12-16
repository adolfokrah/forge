/** An iPhone's status bar, in points: 9:41 on the left; signal, Wi‑Fi and battery on the right. */
export function IPhoneStatusBar({ dark = false }: { dark?: boolean }): React.JSX.Element {
  const ink = dark ? '#fff' : '#000'
  return (
    <div
      className="flex h-[54px] shrink-0 items-center justify-between px-[34px] pt-[6px]"
      style={{ color: ink }}
    >
      <span className="w-[72px] text-center text-[17px] font-semibold tracking-[-0.02em]">
        9:41
      </span>
      <span className="flex w-[78px] items-center justify-center gap-[6px]">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={i * 4.8}
              y={9 - i * 3}
              width="3.2"
              height={3 + i * 3}
              rx="0.8"
              fill={ink}
            />
          ))}
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
          <path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Z" fill={ink} />
          <path d="M3.3 6.8a6.6 6.6 0 0 1 9.4 0l-1.4 1.4a4.6 4.6 0 0 0-6.6 0L3.3 6.8Z" fill={ink} />
          <path d="M1 4.5a9.9 9.9 0 0 1 14 0l-1.4 1.4a7.9 7.9 0 0 0-11.2 0L1 4.5Z" fill={ink} />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
          <rect
            x="0.5"
            y="0.5"
            width="23"
            height="12"
            rx="3.8"
            fill="none"
            stroke={ink}
            strokeOpacity="0.4"
          />
          <rect x="2" y="2" width="20" height="9" rx="2.5" fill={ink} />
          <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill={ink} fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  )
}
