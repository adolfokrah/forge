/** A down arrow onto a line, for download buttons before the system is known. */
export function DownloadIcon({ className = 'size-4' }: { className?: string }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
