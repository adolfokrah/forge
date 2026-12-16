import { z } from 'zod'
import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@shared/constants'

// What the chat may send to the main process: a message with its attachments, and
// answers to the AI's questions, permission cards and plans.

const Attachment = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('file'),
    name: z.string().min(1).max(200),
    mime: z.string().max(200),
    data: z
      .instanceof(Uint8Array)
      .refine((d) => d.byteLength <= MAX_ATTACHMENT_BYTES, 'File is too big')
  }),
  z.object({
    kind: z.literal('element'),
    selector: z.string().max(2000),
    tag: z.string().min(1).max(40),
    text: z.string().max(2000),
    html: z.string().max(4000),
    frame: z
      .string()
      .regex(/^[a-z0-9][a-z0-9-]{0,80}$/)
      .optional(),
    brief: z
      .string()
      .regex(/^\.forge\/artifacts\/briefs\/[a-z0-9-]{1,120}\.md$/)
      .optional(),
    motion: z
      .object({
        video: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/),
        file: z
          .string()
          .max(300)
          .regex(/^(?!.*\.\.)[\w][\w./-]*\.html$/),
        time: z.number().min(0).max(36_000)
      })
      .optional(),
    image: z
      .instanceof(Uint8Array)
      .refine((d) => d.byteLength <= MAX_ATTACHMENT_BYTES, 'Image is too big')
  }),
  z.object({
    kind: z.literal('figma'),
    path: z
      .string()
      .max(4096)
      .regex(/\.fig$/i, 'Only .fig files'),
    name: z.string().min(1).max(200),
    screens: z
      .array(z.object({ id: z.string().regex(/^[\w:;-]{1,100}$/), name: z.string().max(300) }))
      .min(1, 'Pick at least one screen')
      .max(MAX_ATTACHMENTS)
  }),
  z.object({
    kind: z.literal('link'),
    url: z
      .string()
      .url()
      .max(2000)
      .refine((u) => /^https?:\/\//.test(u), 'Only web links')
  })
])

export const Send = z.object({
  projectId: z.string().uuid(),
  chatId: z.string().uuid(),
  text: z.string().trim().min(1).max(20_000),
  modelId: z.string().min(1).max(100),
  attachments: z.array(Attachment).max(MAX_ATTACHMENTS).default([]),
  effort: z.enum(['low', 'medium', 'high']).optional(),
  planFirst: z.boolean().optional(),
  target: z.enum(['site', 'artifacts', 'motion']).optional(),
  inView: z.enum(['site', 'artifacts', 'motion']).nullable().optional(),
  motionVideo: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{0,63}$/)
    .optional()
})

export const Answer = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('question'),
    answers: z.record(z.string().max(200), z.array(z.string().max(5000)).max(20))
  }),
  z.object({ kind: z.literal('permission'), decision: z.enum(['allow', 'always', 'deny']) }),
  z.object({
    kind: z.literal('plan'),
    approve: z.boolean(),
    feedback: z.string().max(5000).optional()
  })
])
