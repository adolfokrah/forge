import { useShortcuts } from '../hooks/useShortcuts'

/** Keyboard shortcuts: every command that has keys. */
export function Shortcuts(): React.JSX.Element {
  const { rows } = useShortcuts()
  return (
    <table className="shortcut-table">
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.label}${r.keys.join('')}`}>
            <td>{r.label}</td>
            <td>
              {r.keys.map((k) => (
                <span key={k} className="kbd">
                  {k}
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
