import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PlanSchema } from "../plan/plan-schema";
import type { PlanApprover } from "./plan-approver";

export function registerApproveTool(server: McpServer, approver: PlanApprover) {
  server.registerTool(
    "approve_plan",
    {
      description:
        "Check a screen plan and, only if it has no violations, write approved-plan.json for drawing.",
      inputSchema: {
        plan: PlanSchema,
        theme: z.enum(["White", "Gray 10", "Gray 90", "Gray 100"]),
      },
    },
    async ({ plan, theme }) => {
      const result = await approver.approve(plan, theme);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    },
  );
}
