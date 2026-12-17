import { rmSync, writeFileSync } from "node:fs";
import type { GraphStore } from "../graph/graph-store";
import { PlanSchema } from "../plan/plan-schema";
import type { GraphPlanChecker } from "../validation/graph-plan-checker";

export class PlanApprover {
  constructor(
    private readonly store: GraphStore,
    private readonly checker: GraphPlanChecker,
    private readonly outputPath: string,
  ) {}

  async approve(input: unknown, theme: string) {
    // Remove the old file first, so a rejected plan leaves nothing to draw.
    rmSync(this.outputPath, { force: true });

    const violations = await this.checker.check(input);
    if (violations.length > 0) return { approved: false, violations };

    const plan = PlanSchema.parse(input);
    const screens = [];
    for (const { id, elements } of plan.screens) {
      const drawn = [];
      for (const element of elements) {
        drawn.push(await this.resolve(element, theme));
      }
      screens.push({ id, elements: drawn });
    }

    const approved = {
      theme,
      background: await this.colour("color.background", theme),
      textColor: await this.colour("color.text-primary", theme),
      layer: await this.colour("color.layer-01", theme),
      screens,
    };
    writeFileSync(this.outputPath, JSON.stringify(approved, null, 2));
    return { approved: true, violations, file: this.outputPath };
  }

  private async resolve(
    element: ReturnType<
      typeof PlanSchema.parse
    >["screens"][number]["elements"][number],
    theme: string,
  ) {
    const { component, label, background, textColor, height } = element;
    if (component !== "Button") return { component, label };

    if (!background || !textColor || !height) {
      throw new Error(
        `Button "${label}" needs background, textColor and height`,
      );
    }
    return {
      component,
      label,
      background: await this.colour(background, theme),
      textColor: await this.colour(textColor, theme),
      height: Number(await this.value(height)),
    };
  }

  private async colour(token: string, theme: string) {
    const [row] = await this.store.query(
      "MATCH (:Token {name: $token})-[v:HAS_VALUE]->(:Theme {name: $theme}) RETURN v.value AS value",
      { token, theme },
    );
    if (!row) throw new Error(`No ${theme} value for ${token}`);
    return String(row.value);
  }

  private async value(token: string) {
    const [row] = await this.store.query(
      "MATCH (t:Token {name: $token}) RETURN t.value AS value",
      { token },
    );
    if (!row) throw new Error(`Unknown token: ${token}`);
    return String(row.value);
  }
}
