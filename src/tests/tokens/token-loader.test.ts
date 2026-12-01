import { describe, expect, it } from "vitest";
import { TokenLoader } from "../../tokens/token-loader";

describe("TokenLoader", () => {
  it("flattens groups into named tokens", () => {
    const json = JSON.stringify({
      color: { primary: { $value: { hex: "#1D4ED8" } } },
      space: { sm: { $value: { value: 8 } } },
    });
    const loader = new TokenLoader(() => json);

    expect(loader.load("unused.json")).toEqual([
      { name: "color.primary", value: "#1D4ED8" },
      { name: "space.sm", value: 8 },
    ]);
  });
});
