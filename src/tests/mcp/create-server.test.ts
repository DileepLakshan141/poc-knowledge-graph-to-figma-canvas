import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildGraph } from "../../graph/build-graph";
import type { GraphStore } from "../../graph/graph-store";
import { ScreenSpecRepository } from "../../graph/screen-spec-repository";
import { createServer } from "../../mcp/create-server";
import { GraphPlanChecker } from "../../validation/graph-plan-checker";

describe("MCP server", () => {
  let store: GraphStore;
  let checker: GraphPlanChecker;
  const client = new Client({ name: "test", version: "0.1.0" });

  beforeAll(async () => {
    store = await buildGraph("data");
    checker = new GraphPlanChecker(store);
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await createServer(new ScreenSpecRepository(store), checker).connect(
      serverSide,
    );
    await client.connect(clientSide);
  });
  afterAll(async () => {
    await client.close();
    await store.close();
  });

  it("returns a screen spec through the tool", async () => {
    const result = await client.callTool({
      name: "get_screen_spec",
      arguments: { screen: "ConfirmDelete" },
    });

    expect(JSON.stringify(result.content)).toContain(
      "color.action-destructive",
    );
  });

  it("rejects a blue delete button", async () => {
    const button = {
      component: "Button",
      label: "Delete",
      variant: "destructive",
      intent: "delete",
      goesTo: "ConfirmDelete",
      background: "color.action-primary",
      textColor: "color.on-action",
      height: "size.touch-target",
    };
    const plan = { screens: [{ id: "SavedAddresses", elements: [button] }] };

    const result = await client.callTool({
      name: "check_plan",
      arguments: { plan },
    });

    expect(JSON.stringify(result.content)).toContain("VARIANT");
  });
});
