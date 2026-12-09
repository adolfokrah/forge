/** The project's settings sections, for the Settings screen's nav and search. */
export const PROJECT_SECTIONS = [
  {
    id: 'secrets',
    icon: 'key',
    title: 'Secrets & keys',
    terms: 'env environment variables api keys tokens .env.local vite'
  },
  { id: 'skills', icon: 'book', title: 'Skills', terms: 'instructions how to commands claude' },
  { id: 'notes', icon: 'note', title: 'Notes for the AI', terms: 'notes agents claude.md context' },
  {
    id: 'permissions',
    icon: 'shield',
    title: 'Permissions',
    terms: 'ask before allow routine skip always'
  }
]
