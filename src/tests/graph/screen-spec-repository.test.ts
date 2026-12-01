import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildGraph } from "../../graph/build-graph";
import { ScreenSpecRepository } from "../../graph/screen-spec-repository";
import type { GraphStore } from "../../graph/graph-store";

describe("getScreenSpec", () => {
  let store: GraphStore;
  let repository: ScreenSpecRepository;
  beforeAll(async () => {
    store = await buildGraph("data");
    repository = new ScreenSpecRepository(store);
  });
  afterAll(() => store.close());

  it("returns what Confirm Delete needs", async () => {
    const spec = await repository.findByScreen("ConfirmDelete");

    expect(spec.next).toEqual(["SavedAddresses"]);
    expect(spec.rules).toHaveLength(6);
    expect(spec.variants).toContainEqual({
      component: "Button",
      variant: "destructive",
      role: "background",
      token: "color.action-destructive",
      value: "#B3261E",
    });
  });

  it("rejects an unknown screen", async () => {
    await expect(repository.findByScreen("Refunds")).rejects.toThrow(
      "Unknown screen",
    );
  });
});
