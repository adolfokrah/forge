import { AI_LOGOS } from '../../content/home'

/** AI tools and model access Forge supports. */
export function AiLogos(): React.JSX.Element {
  return (
    <ul className="mt-5 flex gap-2">
      {AI_LOGOS.map(([id, name]) => (
        <li key={id} title={name}>
          <img src={`/ai/${id}.svg`} alt={name} width={32} height={32} loading="lazy" className="size-8 rounded-lg ring-1 ring-line" />
        </li>
      ))}
      <li className="rounded-lg ring-1 ring-line px-3 py-1.5 text-sm text-paper">OpenCode</li>
      <li className="rounded-lg ring-1 ring-line px-3 py-1.5 text-sm text-muted">+100</li>
    </ul>
  )
}
