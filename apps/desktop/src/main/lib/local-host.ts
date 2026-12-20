// Forge's own small servers listen on 127.0.0.1 only. A web page can still reach them
// through DNS rebinding (its own name pointed at 127.0.0.1), but then the request's Host
// is that name, not this computer's address: such requests are refused.

/** True when a request's Host header is this computer's address on `port`. */
export function isLocalHost(host: string | undefined, port: number): boolean {
  return host === `127.0.0.1:${port}` || host === `localhost:${port}`
}
