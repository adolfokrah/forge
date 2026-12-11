/** A folder for the Storage empty states, a shade lighter than the background. */
export function FolderArt(): React.JSX.Element {
  return (
    <svg className="files-art" viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
      <path
        className="back"
        d="M4 8a5 5 0 015-5h14.2a5 5 0 013.6 1.5L31 9h24a5 5 0 015 5v29a5 5 0 01-5 5H9a5 5 0 01-5-5z"
      />
      <path
        className="front"
        d="M4 18a5 5 0 015-5h46a5 5 0 015 5v25a5 5 0 01-5 5H9a5 5 0 01-5-5z"
      />
    </svg>
  )
}
