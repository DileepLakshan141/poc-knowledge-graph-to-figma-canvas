import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DesignSchema } from "../../design/design-schema";

describe("DesignSchema", () => {
  it("accepts the real design file", () => {
    const design = JSON.parse(readFileSync("data/design.json", "utf8"));
    expect(DesignSchema.safeParse(design).success).toBe(true);
  });
});
