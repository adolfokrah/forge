import { PreviewCard } from './PreviewCard'

/** A reply's preview cards (.pcards): the first large, the rest two to a row. */
export function PreviewCards({
  projectId,
  paths,
  reply,
  ready
}: {
  projectId: string
  paths: string[]
  reply: string
  ready: boolean
}): React.JSX.Element {
  const [first, ...rest] = paths
  return (
    <div className="mt-[4px] flex flex-none flex-col gap-[8px]">
      <PreviewCard projectId={projectId} path={first} reply={reply} ready={ready} big />
      {rest.length > 0 && (
        <div className="grid grid-cols-2 gap-[8px]">
          {rest.map((p) => (
            <PreviewCard key={p} projectId={projectId} path={p} reply={reply} ready={ready} />
          ))}
        </div>
      )}
    </div>
  )
}
