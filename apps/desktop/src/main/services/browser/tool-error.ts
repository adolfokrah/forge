// What a browser tool gives back to the AI, and the error it raises for the AI to read.

export type ToolResult = { text: string; image?: { data: string; mimeType: string } }

export class ToolError extends Error {}
