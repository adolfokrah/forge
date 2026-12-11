/** How to bring in a Figma design, with the button that chooses the .fig file. */
export function FigmaSteps({
  onChoose,
  onPickFiles
}: {
  onChoose: () => void
  onPickFiles: () => void
}): React.JSX.Element {
  return (
    <div className="menu up left menu-form">
      <div className="menu-label">Figma design</div>
      <ol className="figma-steps">
        <li>In Figma, open the file and choose File, Save local copy.</li>
        <li>Choose that .fig file here (or drop it on the message box).</li>
        <li>Pick the screens to build.</li>
      </ol>
      <button type="button" className="btn" onClick={onChoose}>
        Choose .fig file…
      </button>
      <a className="link" style={{ fontSize: 12 }} onClick={onPickFiles}>
        Or attach an exported picture instead
      </a>
    </div>
  )
}
