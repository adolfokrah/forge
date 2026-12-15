// Forge opens the editor with ?theme=light or ?theme=dark so it matches the app. The
// editor's own code reads `data-theme` ("paper" is its light look), so set it before it starts.
const theme = new URLSearchParams(location.search).get('theme')
if (theme === 'light') document.documentElement.dataset.theme = 'paper'
else delete document.documentElement.dataset.theme
document.documentElement.dataset.forgeTheme = theme === 'light' ? 'light' : 'dark'
