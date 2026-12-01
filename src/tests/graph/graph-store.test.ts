import { afterAll, describe, expect, it } from "vitest";
import { GraphStore } from "../../graph/graph-store";

describe("GraphStore", () => {
  const store = new GraphStore();
  afterAll(() => store.close());

  it("passes parameters into a query", async () => {
    const rows = await store.query("RETURN $word AS word", {
      word: "it's safe",
    });
    expect(rows).toEqual([{ word: "it's safe" }]);
  });

  it("throws on invalid Cypher", async () => {
    await expect(store.query("NOT CYPHER")).rejects.toThrow();
  });
});
