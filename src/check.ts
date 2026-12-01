import { readFileSync } from "node:fs";
import { buildGraph } from "./graph/build-graph";
import { GraphPlanChecker } from "./validation/graph-plan-checker";

const store = await buildGraph("data");
const plan = JSON.parse(
  readFileSync(process.argv[2] ?? "data/plan.json", "utf8"),
);

console.table(await new GraphPlanChecker(store).check(plan));
await store.close();
