/** "1 change", "3 changes". */
export const changes = (n: number): string => `${n} change${n === 1 ? '' : 's'}`

/** "1 update", "3 updates". */
export const updates = (n: number): string => `${n} update${n === 1 ? '' : 's'}`
