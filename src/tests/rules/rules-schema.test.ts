import { describe, expect, it } from "vitest";
import { RuleFileSchema } from "../../rules/rules-schema";

const rule = { id: "R1", text: "Sample rule.", appliesTo: ["Button"] };

describe("RuleFileSchema constraints", () => {
  it("accepts a valid rule", () => {
    expect(RuleFileSchema.safeParse([rule]).success).toBe(true);
  });

  it("rejects an unknown target", () => {
    const bad = { ...rule, appliesTo: ["Buton"] };
    expect(RuleFileSchema.safeParse([bad]).success).toBe(false);
  });

  it("rejects duplicate ids", () => {
    expect(RuleFileSchema.safeParse([rule, rule]).success).toBe(false);
  });
});
