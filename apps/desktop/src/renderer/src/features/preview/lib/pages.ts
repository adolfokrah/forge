/** A page's name in the switcher: "Home" for the root, else its path. */
export const label = (path: string): string => (path === '/' || path === '' ? 'Home' : path)
