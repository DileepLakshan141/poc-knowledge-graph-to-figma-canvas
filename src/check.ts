import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildGraph } from "./graph/build-graph";
import { GraphPlanChecker } from "./validation/graph-plan-checker";

// The plan's folder decides which tokens, design and rules are loaded.
const planPath = process.argv[2] ?? "data/carbon/plan.json";
const store = await buildGraph(dirname(planPath));
const plan = JSON.parse(readFileSync(planPath, "utf8"));

console.table(await new GraphPlanChecker(store).check(plan));
await store.close();
