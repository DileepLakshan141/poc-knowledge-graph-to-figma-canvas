import { z } from "zod";

// 6 digits, or 8 when the colour is see-through.
const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/);

const ColorValue = z.object({
  hex: Hex,
});

const SizeValue = z.object({
  value: z.number(),
});

const TokenSchema = z.object({
  $value: z.union([ColorValue, SizeValue]),
  $description: z.string().optional(),
  $themes: z.record(z.string(), Hex).optional(),
});

export const TokenFileSchema = z.record(
  z.string(),
  z.record(z.string(), TokenSchema),
);

export type TokenFile = z.infer<typeof TokenFileSchema>;
