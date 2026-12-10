import { z } from "zod";

/**
 * API resource ids — ULID/UUID strings on the wire; numeric ids are coerced to string.
 */
export const apiIdSchema = z
  .union([z.string().min(1), z.number().finite()])
  .transform(String);

export type ApiId = z.infer<typeof apiIdSchema>;