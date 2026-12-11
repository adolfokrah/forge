import { CONNECTOR_LOGOS, MORE_CONNECTORS } from '../../content/home'

/** Marks of some of Forge's connectors, and how many more there are. */
export function ConnectorLogos(): React.JSX.Element {
  return (
    <div className="mt-5 flex items-center">
      <ul className="flex flex-wrap gap-2">
        {CONNECTOR_LOGOS.map(([id, name]) => (
          <li key={id} title={name}>
            <img
              src={`/connectors/${id}.svg`}
              alt={name}
              width={32}
              height={32}
              loading="lazy"
              className="size-8 rounded-lg bg-ink-3 ring-1 ring-line"
            />
          </li>
        ))}
      </ul>
      <span className="ml-3 rounded-full border border-line px-2.5 py-1 text-xs text-muted tabular-nums">
        +{MORE_CONNECTORS} more
      </span>
    </div>
  )
}
