/** A few lines of code or command output, opened from a step or a changed file. */
export function CodePeek({ file, code }: { file: string | null; code: string }): React.JSX.Element {
  return (
    <pre className="max-h-[260px] max-w-full overflow-auto rounded-[8px] border border-line bg-ink px-[10px] py-[8px] font-mono text-[12.5px] leading-[1.5] text-text-muted">
      {file && <div className="mb-[4px] text-text-faint">{file}</div>}
      <code>{code}</code>
    </pre>
  )
}
