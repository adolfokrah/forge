import { AI_LOGOS } from '../../content/home'

/** The AI tools Forge runs on, as small tiles. */
export function AiLogos(): React.JSX.Element {
  return (
    <ul className="mt-5 flex gap-2">
      {AI_LOGOS.map(([id, name]) => (
        <li key={id} title={name}>
          <img
            src={`/ai/${id}.svg`}
            alt={name}
            width={32}
            height={32}
            loading="lazy"
            className="size-8 rounded-lg ring-1 ring-line"
          />
        </li>
      ))}
    </ul>
  )
}
