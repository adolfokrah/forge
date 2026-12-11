/** A hand cursor, as when dragging. */
export function HandCursor({ className }: { className: string }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute size-7 drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)] ${className}`}
    >
      <path
        d="M8 11V6.5a1.5 1.5 0 013 0V10m0-1.5a1.5 1.5 0 013 0V10m0-.5a1.5 1.5 0 013 0V14c0 3.5-2.2 6-5.5 6-2.6 0-3.8-1.2-5.2-3.4L4.8 14a1.4 1.4 0 012.3-1.6L8 13.5"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
