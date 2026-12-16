/** Strada's fonts (Archivo and Anton), from the recording's assets folder; nothing without one. */
export function StradaFonts({ assets }: { assets: string | null }): React.JSX.Element | null {
  if (!assets) return null
  return (
    <style>{`@font-face{font-family:Archivo;src:url("${assets}fonts/archivo.woff2") format("woff2");font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:Anton;src:url("${assets}fonts/anton.woff2") format("woff2")}`}</style>
  )
}
