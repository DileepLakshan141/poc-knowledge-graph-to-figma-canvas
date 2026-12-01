import { describe, expect, it } from "vitest";
import { PlanSchema } from "../../plan/plan-schema";

const planWith = (element: object) => ({
  screens: [{ id: "ConfirmDelete", elements: [element] }],
});

describe("PlanSchema", () => {
  it("accepts a button element", () => {
    const plan = planWith({
      component: "Button",
      label: "Delete",
      variant: "destructive",
    });
    expect(PlanSchema.safeParse(plan).success).toBe(true);
  });

  it("rejects an invented component", () => {
    const plan = planWith({ component: "FancyDeleteButton", label: "Delete" });
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });
});
