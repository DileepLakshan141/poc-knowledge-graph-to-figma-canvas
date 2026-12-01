import type { GraphStore } from "../graph/graph-store";
import { checkPlan } from "./check-plan";
import { ruleChecks } from "./rule-check";
import { variantColoursMatch, type VariantColours } from "./variant-colours";

export class GraphPlanChecker {
  constructor(private readonly store: GraphStore) {}

  async check(plan: unknown) {
    const checks = [
      ...ruleChecks,
      variantColoursMatch(await this.findVariantColours()),
    ];
    return checkPlan(plan, await this.findTokenValues(), checks);
  }

  private async findTokenValues() {
    const rows = await this.store.query(
      "MATCH (t:Token) RETURN t.name AS name, t.value AS value",
    );
    return new Map(rows.map((row) => [String(row.name), String(row.value)]));
  }

  private async findVariantColours(): Promise<VariantColours> {
    const rows = await this.store.query(`
      MATCH (:Component {name: 'Button'})-[:HAS_VARIANT]->(v:Variant),
            (v)-[:USES_TOKEN {role: 'background'}]->(b:Token),
            (v)-[:USES_TOKEN {role: 'text'}]->(t:Token)
      RETURN v.name AS variant, b.name AS background, t.name AS textColor
    `);
    return new Map(
      rows.map((row) => [
        String(row.variant),
        {
          background: String(row.background),
          textColor: String(row.textColor),
        },
      ]),
    );
  }
}
