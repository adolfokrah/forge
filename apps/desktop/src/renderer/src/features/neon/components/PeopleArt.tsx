/** Two people for the Accounts empty states, a shade lighter than the background (like Storage's folder). */
export function PeopleArt(): React.JSX.Element {
  return (
    <svg className="files-art" viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
      <circle className="back" cx="42" cy="15" r="8" />
      <path className="back" d="M28 46c0-8.3 6.3-15 14-15s14 6.7 14 15z" />
      <circle className="front" cx="24" cy="19" r="9" />
      <path className="front" d="M8 49c0-9.4 7.2-17 16-17s16 7.6 16 17z" />
    </svg>
  )
}
