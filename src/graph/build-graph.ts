import { readFileSync } from "node:fs";
import { DesignSchema } from "../design/design-schema";
import { RuleFileSchema } from "../rules/rules-schema";
import { TokenLoader } from "../tokens/token-loader";
import { GraphStore } from "./graph-store";
import { loadDesign } from "./load-design";
import { loadScreensAndRules } from "./load-screens-and-rules";
import { createSchema } from "./ontology";

export async function buildGraph(dataDir: string) {
  const read = (path: string) => readFileSync(path, "utf8");
  const readJson = (file: string) => JSON.parse(read(`${dataDir}/${file}`));

  const tokens = new TokenLoader(read).load(`${dataDir}/tokens.json`);
  const design = DesignSchema.parse(readJson("design.json"));
  const rules = RuleFileSchema.parse(readJson("rules.json"));

  const store = new GraphStore();
  await createSchema(store);
  await loadDesign(store, tokens, design);
  await loadScreensAndRules(store, design, rules);
  return store;
}
