/** The toolbar's send button: how many marks go to the chat. */
export function attachLabel(count: number): string {
  return count === 1 ? 'Add 1 note to chat' : count ? `Add ${count} notes to chat` : 'Add to chat'
}
