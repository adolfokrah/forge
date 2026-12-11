/** macOS's Applications folder. */
export function ApplicationsFolder(): React.JSX.Element {
  return (
    <div className="grid justify-items-center">
      <svg viewBox="0 0 64 52" width={64} height={52} aria-hidden="true">
        <path
          d="M3 8a4 4 0 014-4h16l5 5h29a4 4 0 014 4v31a4 4 0 01-4 4H7a4 4 0 01-4-4z"
          fill="#2a2a2a"
          stroke="#3a3a3a"
        />
        <path d="M3 16h58v28a4 4 0 01-4 4H7a4 4 0 01-4-4z" fill="#333" />
        <path
          d="M24 26l8 7 8-7M32 33V21"
          stroke="#9a9a9a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <p className="mt-2.5 text-[12.5px] text-muted">Applications</p>
    </div>
  )
}
