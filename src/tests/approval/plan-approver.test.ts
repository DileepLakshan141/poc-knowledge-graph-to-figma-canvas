import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PlanApprover } from "../../approval/plan-approver";
import { GraphStore } from "../../graph/graph-store";
import { loadDesign } from "../../graph/load-design";
import { createSchema } from "../../graph/ontology";
import { GraphPlanChecker } from "../../validation/graph-plan-checker";

const token = (name: string, white: string, dark: string) => ({
  name,
  value: white,
  themes: { White: white, "Gray 100": dark },
});

const tokens = [
  token("color.background", "#ffffff", "#161616"),
  token("color.text-primary", "#161616", "#f4f4f4"),
  token("color.button-primary", "#0f62fe", "#0f62fe"),
  token("color.text-on-color", "#ffffff", "#ffffff"),
  token("color.layer-01", "#f4f4f4", "#262626"),
  { name: "size.touch-target", value: 48 },
];

const button = {
  component: "Button",
  label: "Save",
  variant: "primary",
  background: "color.button-primary",
  textColor: "color.text-on-color",
  height: "size.touch-target",
};
const plan = (changes: object) => ({
  screens: [{ id: "SavedAddresses", elements: [{ ...button, ...changes }] }],
});

describe("PlanApprover", () => {
  const store = new GraphStore();
  const file = join(mkdtempSync(join(tmpdir(), "approve-")), "approved.json");
  const approver = new PlanApprover(store, new GraphPlanChecker(store), file);

  beforeAll(async () => {
    await createSchema(store);
    await loadDesign(store, tokens, {
      screens: [],
      components: [
        {
          name: "Button",
          variants: [
            {
              name: "primary",
              background: "color.button-primary",
              text: "color.text-on-color",
            },
          ],
        },
      ],
    });
  });
  afterAll(() => store.close());

  it("writes the values of the chosen theme", async () => {
    await approver.approve(plan({}), "Gray 100");

    const written = JSON.parse(readFileSync(file, "utf8"));
    expect(written.background).toBe("#161616");
    expect(written.screens[0].elements[0].height).toBe(48);
  });

  it("leaves no file when the plan is rejected", async () => {
    const result = await approver.approve(plan({ height: "48" }), "White");

    expect(result.approved).toBe(false);
    expect(existsSync(file)).toBe(false);
  });
});
