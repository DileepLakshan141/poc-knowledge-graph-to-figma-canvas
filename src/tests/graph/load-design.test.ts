import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Design } from "../../design/design-schema";
import { GraphStore } from "../../graph/graph-store";
import { loadDesign } from "../../graph/load-design";
import { createSchema } from "../../graph/ontology";

const design: Design = {
  components: [
    {
      name: "Button",
      variants: [
        { name: "destructive", background: "color.red", text: "color.white" },
      ],
    },
  ],
  screens: [],
};
const tokens = [
  { name: "color.red", value: "#B3261E" },
  { name: "color.white", value: "#FFFFFF" },
];

describe("loadDesign", () => {
  let store: GraphStore;
  beforeEach(async () => {
    store = new GraphStore();
    await createSchema(store);
  });
  afterEach(async () => {
    await store.close();
  });

  it("links a variant to its background colour", async () => {
    await loadDesign(store, tokens, design);

    const rows = await store.query(
      "MATCH (:Variant {id: $id})-[:USES_TOKEN {role: 'background'}]->(t:Token) RETURN t.value AS value",
      { id: "Button.destructive" },
    );

    expect(rows).toEqual([{ value: "#B3261E" }]);
  });

  it("keeps one value per theme", async () => {
    const themed = tokens.map((token) => ({
      ...token,
      themes: { White: token.value, "Gray 100": "#000000" },
    }));
    await loadDesign(store, themed, design);

    const rows = await store.query(
      "MATCH (:Token {name: 'color.red'})-[v:HAS_VALUE]->(m:Theme) RETURN m.name AS theme, v.value AS value ORDER BY theme",
    );

    expect(rows).toEqual([
      { theme: "Gray 100", value: "#000000" },
      { theme: "White", value: "#B3261E" },
    ]);
  });

  it("refuses a design that names a missing token", async () => {
    await expect(loadDesign(store, [], design)).rejects.toThrow(
      "Unknown tokens",
    );
  });
});
