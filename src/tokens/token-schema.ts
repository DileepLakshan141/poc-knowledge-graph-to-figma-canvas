import { z } from "zod";

const ColorValue = z.object({
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

const SizeValue = z.object({
  value: z.number(),
});

const TokenSchema = z.object({
  $value: z.union([ColorValue, SizeValue]),
});

export const TokenFileSchema = z.record(
  z.string(),
  z.record(z.string(), TokenSchema),
);

export type TokenFile = z.infer<typeof TokenFileSchema>;
