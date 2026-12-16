export type FigmaNode = {
  type: string;
  name: string;
  characters?: string;
  children?: FigmaNode[];
};

export type ColourToken = {
  theme: string;
  name: string;
  role: string;
  hex: string;
};

function textOf(node: FigmaNode): string {
  if (node.type === "TEXT") return node.characters ?? "";
  return (node.children ?? []).map(textOf).join(" ").trim();
}

export type ParseResult = { tokens: ColourToken[]; problems: string[] };

// "#000000 @ 60%" becomes "#00000099". Returns undefined for anything else.
function toHex(line: string): string | undefined {
  if (/^Transparent\b/i.test(line)) return "#00000000";

  const match = line.match(/^(#[0-9a-f]{6})(?:\s*@\s*(\d{1,3})%)?$/i);
  const [, hex, percent] = match ?? [];
  if (!hex || !percent) return hex;

  const alpha = Math.round((Number(percent) / 100) * 255);
  return hex + alpha.toString(16).padStart(2, "0");
}

function parseRow(row: FigmaNode, theme: string): ParseResult {
  const [name = "", role = "", value = ""] = (row.children ?? []).map(textOf);
  const hex = toHex(value.trim().split(/\s*\n\s*/).at(-1) ?? "");
  if (!name.startsWith("$") || !hex) {
    const shown = value.replace(/\n/g, " ");
    return { tokens: [], problems: [`${theme} ${name}: "${shown}"`] };
  }
  const token = { theme, name: name.slice(1), role: role.trim(), hex };
  return { tokens: [token], problems: [] };
}

function merge(results: ParseResult[]): ParseResult {
  return {
    tokens: results.flatMap((result) => result.tokens),
    problems: results.flatMap((result) => result.problems),
  };
}

export function parseColourTables(node: FigmaNode): ParseResult {
  let theme = "";
  const results = (node.children ?? []).map((child) => {
    if (child.type === "TEXT") theme = textOf(child);
    if (child.name !== "Table") return parseColourTables(child);
    const rows = (child.children ?? []).filter((row) => row.name === "Row");
    return merge(rows.map((row) => parseRow(row, theme)));
  });
  return merge(results);
}
