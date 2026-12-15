// The Code tab's syntax colours: VS Code's own (Dark Modern / Light Modern), so code reads
// like it does in a real editor. Hex without the #, as Monaco's rules want it.

/** Token colours per theme, keyed by what they colour. */
export interface SyntaxColors {
  text: string
  keyword: string
  variable: string
  type: string
  string: string
  number: string
  comment: string
  regexp: string
  tag: string
  attribute: string
  delimiter: string
  /** Matching bracket pairs, nested: first, second, third level (then round again). */
  brackets: [string, string, string]
}

export const DARK_SYNTAX: SyntaxColors = {
  text: 'cccccc',
  keyword: '569cd6',
  variable: '9cdcfe',
  type: '4ec9b0',
  string: 'ce9178',
  number: 'b5cea8',
  comment: '6a9955',
  regexp: 'd16969',
  tag: '569cd6',
  attribute: '9cdcfe',
  delimiter: 'd4d4d4',
  brackets: ['ffd700', 'da70d6', '179fff']
}

export const LIGHT_SYNTAX: SyntaxColors = {
  text: '3b3b3b',
  keyword: '0000ff',
  variable: '001080',
  type: '267f99',
  string: 'a31515',
  number: '098658',
  comment: '008000',
  regexp: '811f3f',
  tag: '800000',
  attribute: 'e50000',
  delimiter: '3b3b3b',
  brackets: ['0431fa', '319331', '7b3814']
}
