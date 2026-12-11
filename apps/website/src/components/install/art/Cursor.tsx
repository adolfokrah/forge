/** A pointer cursor, placed over a drawing. */
export function Cursor({ className }: { className: string }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute size-[26px] drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)] ${className}`}
    >
      <path
        d="M5 3l13 7-6 1.6L9.5 18z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
