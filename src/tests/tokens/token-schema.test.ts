import { describe, expect, it } from "vitest";
import { TokenFileSchema } from "../../tokens/token-schema";
const fileWith = ($value: unknown) => ({ color: { sample: { $value } } });

describe("TokenFileSchema", () => {
  it("accepts a valid colour", () => {
    const result = TokenFileSchema.safeParse(fileWith({ hex: "#B3261E" }));
    expect(result.success).toBe(true);
  });

  it("rejects a colour name instead of a hex code", () => {
    const result = TokenFileSchema.safeParse(fileWith({ hex: "red" }));
    expect(result.success).toBe(false);
  });

  it("rejects a misspelled key", () => {
    const result = TokenFileSchema.safeParse(fileWith({ hx: "#B3261E" }));
    expect(result.success).toBe(false);
  });
});
