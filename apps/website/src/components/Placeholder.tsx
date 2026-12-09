// Stand-in for an image or screenshot that hasn't been made yet.
// `label` says what should go here so the final picture is easy to brief.
export function Placeholder({
  label,
  className = '',
  ratio
}: {
  label: string
  className?: string
  ratio?: string
}) {
  return (
    <div
      role="img"
      aria-label={`Placeholder: ${label}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={`placeholder relative grid place-items-center overflow-hidden border border-line ${className}`}
    >
      <span className="max-w-[28ch] px-4 text-center text-[13px] leading-snug text-faint">{label}</span>
    </div>
  )
}
