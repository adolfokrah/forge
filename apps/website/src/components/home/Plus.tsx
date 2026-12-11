/** The plus sign that turns as a question opens. */
export function Plus({ className = 'size-4' }: { className?: string }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 3v10M3 8h10" strokeLinecap="round" />
    </svg>
  )
}
