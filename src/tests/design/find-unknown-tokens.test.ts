import { describe, expect, it } from "vitest";
import type { Design } from "../../design/design-schema";
import { findUnknownTokens } from "../../design/find-unknown-tokens";

const design: Design = {
  components: [
    {
      name: "Button",
      variants: [
        {
          name: "destructive",
          background: "color.typo",
          text: "color.on-action",
        },
      ],
    },
  ],
  screens: [],
};

describe("findUnknownTokens", () => {
  it("reports a token name that does not exist", () => {
    expect(findUnknownTokens(design, ["color.on-action"])).toEqual([
      "color.typo",
    ]);
  });
});
