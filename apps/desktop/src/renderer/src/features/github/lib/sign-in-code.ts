/** GitHub's sign-in code ("WDJB-M48K") as boxes: the characters, and how many go in each half. */
export function signInCodeBoxes(code: string): { value: string; halves: [number, number] } {
  const [first = '', ...rest] = code.split('-')
  const value = first + rest.join('')
  return { value, halves: [first.length, value.length - first.length] }
}
