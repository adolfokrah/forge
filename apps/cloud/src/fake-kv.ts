// A KV namespace in memory, for tests.

export function fakeKV(
  seed: Record<string, unknown> = {}
): KVNamespace & { data: Map<string, string> } {
  const data = new Map(
    Object.entries(seed).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
  )
  return {
    data,
    async get(key: string, type?: string) {
      const v = data.get(key)
      if (v === undefined) return null
      return type === 'json' ? JSON.parse(v) : v
    },
    async put(key: string, value: string) {
      data.set(key, value)
    },
    async delete(key: string) {
      data.delete(key)
    },
    async list({ prefix = '' }: { prefix?: string } = {}) {
      const keys = [...data.keys()]
        .filter((k) => k.startsWith(prefix))
        .sort()
        .map((name) => ({ name }))
      return { keys, list_complete: true, cursor: '' }
    }
  } as unknown as KVNamespace & { data: Map<string, string> }
}

/** A Durable Object namespace in memory: one instance per name, one request at a time each. */
export function fakeDO(
  make: (state: DurableObjectState) => { fetch(request: Request): Promise<Response> }
): DurableObjectNamespace {
  const objects = new Map<
    string,
    { obj: { fetch(request: Request): Promise<Response> }; queue: Promise<unknown> }
  >()
  return {
    idFromName: (name: string) => name,
    get(id: string) {
      let entry = objects.get(id)
      if (!entry) {
        const data = new Map<string, unknown>()
        const storage = {
          get: async (k: string) => structuredClone(data.get(k)),
          put: async (k: string, v: unknown) => void data.set(k, structuredClone(v)),
          delete: async (k: string) => data.delete(k)
        }
        entry = {
          obj: make({ storage } as unknown as DurableObjectState),
          queue: Promise.resolve()
        }
        objects.set(id, entry)
      }
      const e = entry
      return {
        fetch(input: string, init?: RequestInit) {
          const run = e.queue.then(() => e.obj.fetch(new Request(input, init)))
          e.queue = run.catch(() => undefined)
          return run
        }
      }
    }
  } as unknown as DurableObjectNamespace
}
