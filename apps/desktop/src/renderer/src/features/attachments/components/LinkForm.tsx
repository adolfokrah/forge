/** The "+" menu's website link box. */
export function LinkForm({
  link,
  setLink,
  onSubmit
}: {
  link: string
  setLink: (text: string) => void
  onSubmit: (e: React.FormEvent) => void
}): React.JSX.Element {
  return (
    <form className="menu up left menu-form" onSubmit={onSubmit}>
      <label className="menu-label" htmlFor="attach-link">
        Website link
      </label>
      <input
        id="attach-link"
        className="input"
        autoFocus
        placeholder="example.com"
        value={link}
        onChange={(e) => setLink(e.target.value)}
      />
      <button type="submit" className="btn" disabled={!link.trim()}>
        Add link
      </button>
    </form>
  )
}
