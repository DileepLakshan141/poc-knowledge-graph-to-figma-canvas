import { readFileSync, writeFileSync } from "node:fs";
import { parseColourTables, type FigmaNode } from "./parse-colour-tables";

const snapshot: { nodes: Record<string, { document: FigmaNode }> } = JSON.parse(
  readFileSync("data/raw/colors-page.json", "utf8"),
);

const results = Object.values(snapshot.nodes).map(({ document }) =>
  parseColourTables(document),
);
const tokens = results.flatMap((result) => result.tokens);
const problems = results.flatMap((result) => result.problems);

type Entry = {
  $value: { hex: string };
  $description: string;
  $themes: Record<string, string>;
};

const color: Record<string, Entry> = {};
for (const { theme, name, role, hex } of tokens) {
  const entry = (color[name] ??= {
    $value: { hex }, // the first theme in the file (White) is the default
    $description: role,
    $themes: {},
  });
  entry.$themes[theme] = hex;
}

// Sizes, spacing and radius are not on the Colors page, so keep the typed ones.
const { color: _old, ...typed } = JSON.parse(
  readFileSync("data/tokens.json", "utf8"),
);

writeFileSync(
  "data/tokens.carbon.json",
  JSON.stringify({ color, ...typed }, null, 2),
);
console.log(
  `Read ${tokens.length} rows, wrote ${Object.keys(color).length} colour tokens`,
);
console.log(`Skipped ${problems.length} rows:\n${problems.join("\n")}`);
