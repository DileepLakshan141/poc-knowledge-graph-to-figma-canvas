import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ScreenSpecRepository } from "../graph/screen-spec-repository";
import { ScreenId } from "../shared/names";
import { PlanSchema } from "../plan/plan-schema";
import type { GraphPlanChecker } from "../validation/graph-plan-checker";

export function createServer(
  repository: ScreenSpecRepository,
  checker: GraphPlanChecker,
) {
  const server = new McpServer({ name: "design-graph", version: "0.1.0" });

  server.registerTool(
    "get_screen_spec",
    {
      description:
        "Get the components, token values, rules and next screens for one screen. Call this before planning or drawing a screen.",
      inputSchema: { screen: ScreenId.describe("Screen id") },
    },
    async ({ screen }) => {
      const spec = await repository.findByScreen(screen);
      return {
        content: [{ type: "text", text: JSON.stringify(spec, null, 2) }],
      };
    },
  );

  server.registerTool(
    "check_plan",
    {
      description:
        "Check a screen plan against the design rules. Call this before drawing. Draw only when it returns an empty list.",
      inputSchema: { plan: PlanSchema },
    },
    async ({ plan }) => {
      const violations = await checker.check(plan);
      return {
        content: [{ type: "text", text: JSON.stringify(violations, null, 2) }],
      };
    },
  );

  return server;
}
