const MAX_DETAIL_LINES = 40

/**
 * The message that hands a problem to the AI ("Let Forge fix this"), with the last lines
 * of what Forge saw (logs, an error) so it can start straight away.
 */
export function fixRequest(problem: string, details?: string): string {
  const shown = details?.trim().split('\n').slice(-MAX_DETAIL_LINES).join('\n')
  return [
    problem,
    ...(shown ? ['', 'What Forge saw:', '```', shown, '```'] : []),
    '',
    'Please fix it.'
  ].join('\n')
}
