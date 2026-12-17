// Vite imports the main process uses: `?raw` gives a file's text (a harness's SVG tile).
declare module '*?raw' {
  const text: string
  export default text
}
