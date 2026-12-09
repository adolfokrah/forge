import { z } from 'zod'

// What the Neon tab's Storage section may send to the main process.

export const Bucket = z.string().regex(/^[a-z0-9][a-z0-9.-]{1,253}[a-z0-9]$/)

/** No part of a name may be '.' or '..': URLs resolve those to the folder above. */
const noDotParts = (k: string): boolean => !k.split('/').some((p) => p === '.' || p === '..')

/** An object key: any name up to 1 KB, no control characters, no '.'/'..' parts. */
export const Key = z
  .string()
  .min(1)
  .max(1024)
  .refine((k) => ![...k].some((c) => c.charCodeAt(0) < 32), 'Bad file name.')
  .refine(noDotParts, 'Bad file name.')
/** Files uploaded from the Neon tab, up to 100 MB. */
export const Upload = z.object({
  name: Key,
  type: z.string().max(200),
  data: z.instanceof(Uint8Array).refine((d) => d.byteLength <= 100 * 1024 * 1024, 'Too big.')
})

/** A Neon Auth user id: short, no control characters or slashes. */
export const AuthUserId = z
  .string()
  .min(1)
  .max(200)
  .refine((k) => ![...k].some((c) => c.charCodeAt(0) < 32 || c === '/'), 'Bad account.')
  .refine(noDotParts, 'Bad account.')

/** What the Accounts section searches for. */
export const AccountSearch = z.string().max(200)
