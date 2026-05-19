import { z } from "zod";

export const PageSignalsSchema = z.object({
  copiedText: z.boolean(),
  downloaded: z.boolean(),
  bookmarked: z.boolean(),
  revisited: z.boolean(),
});

export const PageMemoryInputSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1),
  text: z.string().min(1),
  visitStartedAt: z.string().datetime(),
  visitEndedAt: z.string().datetime(),
  signals: PageSignalsSchema,
});

export const RecallQuerySchema = z.object({
  query: z.string().trim().min(1),
  limit: z.number().int().min(1).max(50).optional(),
});
