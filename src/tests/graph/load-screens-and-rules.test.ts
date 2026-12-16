import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DesignSchema } from "../../design/design-schema";
import { GraphStore } from "../../graph/graph-store";
import { loadDesign } from "../../graph/load-design";
import { loadScreensAndRules } from "../../graph/load-screens-and-rules";
import { createSchema } from "../../graph/ontology";
import { RuleFileSchema } from "../../rules/rules-schema";
import { TokenLoader } from "../../tokens/token-loader";

const read = (path: string) => readFileSync(path, "utf8");

describe("the full graph", () => {
  const store = new GraphStore();

  beforeAll(async () => {
    const tokens = new TokenLoader(read).load("data/tokens.json");
    const design = DesignSchema.parse(JSON.parse(read("data/design.json")));
    const rules = RuleFileSchema.parse(JSON.parse(read("data/rules.json")));

    await createSchema(store);
    await loadDesign(store, tokens, design);
    await loadScreensAndRules(store, design, rules);
  });
  afterAll(() => store.close());

  it("finds every rule for a screen, directly or through its components", async () => {
    const rows = await store.query(`
      MATCH (s:Screen {id: 'ConfirmDelete'})-[:CONSTRAINED_BY]->(r:Rule)
      RETURN r.id AS id
      UNION
      MATCH (:Screen {id: 'ConfirmDelete'})-[:CONTAINS]->(:Component)-[:CONSTRAINED_BY]->(r:Rule)
      RETURN r.id AS id
    `);

    expect(rows.map((row) => row.id).sort()).toEqual([
      "R1",
      "R2",
      "R3",
      "R4",
      "R5",
      "R6",
    ]);
  });
});
