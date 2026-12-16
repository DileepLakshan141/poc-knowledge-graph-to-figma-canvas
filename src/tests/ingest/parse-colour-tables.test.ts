import { describe, expect, it } from "vitest";
import {
  parseColourTables,
  type FigmaNode,
} from "../../ingest/figma/parse-colour-tables";

const text = (characters: string): FigmaNode => ({
  type: "TEXT",
  name: "text",
  characters,
});

const frame = (name: string, ...children: FigmaNode[]): FigmaNode => ({
  type: "FRAME",
  name,
  children,
});

const page = (value: string) =>
  frame(
    "Content",
    text("White"),
    frame(
      "Table",
      frame("Header", text("Token")),
      frame("Row", text("$layer-01"), text("A layer\n"), text(value)),
    ),
  );

describe("parseColourTables", () => {
  it("reads theme, name, role and hex from a row", () => {
    expect(parseColourTables(page("Gray 10\n—\n#f4f4f4")).tokens).toEqual([
      { theme: "White", name: "layer-01", role: "A layer", hex: "#f4f4f4" },
    ]);
  });

  it("reports a short hex value instead of guessing it", () => {
    const result = parseColourTables(page("Gray 10\n—\n#f4f4f"));

    expect(result.tokens).toEqual([]);
    expect(result.problems).toHaveLength(1);
  });

  it("turns an opacity into an 8-digit hex", () => {
    const [token] = parseColourTables(page("Black\n—\n#000000 @ 60%")).tokens;

    expect(token?.hex).toBe("#00000099");
  });
});
