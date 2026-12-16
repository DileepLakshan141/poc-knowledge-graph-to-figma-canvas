import { fileURLToPath } from "node:url";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { buildGraph } from "../graph/build-graph";
import { ScreenSpecRepository } from "../graph/screen-spec-repository";
import { createServer } from "./create-server";
import { GraphPlanChecker } from "../validation/graph-plan-checker";

const dataDir = fileURLToPath(new URL("../../data/carbon", import.meta.url));
const store = await buildGraph(dataDir);
const checker = new GraphPlanChecker(store);
const server = createServer(new ScreenSpecRepository(store), checker);

await server.connect(new StdioServerTransport());
