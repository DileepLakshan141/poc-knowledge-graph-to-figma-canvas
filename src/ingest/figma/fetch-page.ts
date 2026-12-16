import { mkdirSync, writeFileSync } from "node:fs";

const token = process.env.FIGMA_TOKEN;
const [fileKey, nodeId] = process.argv.slice(2);

if (!token || !fileKey || !nodeId) {
  throw new Error("Need FIGMA_TOKEN in .env, then: <fileKey> <nodeId>");
}

const url = new URL(`https://api.figma.com/v1/files/${fileKey}/nodes`);
url.searchParams.set("ids", nodeId.replace("-", ":"));

const response = await fetch(url, { headers: { "X-Figma-Token": token } });

if (!response.ok) {
  const wait = response.headers.get("retry-after");
  throw new Error(
    `Figma ${response.status}${wait ? `, retry after ${wait}s` : ""}`,
  );
}

mkdirSync("data/raw", { recursive: true });
const data = await response.json();
writeFileSync("data/raw/colors-page.json", JSON.stringify(data, null, 2));
console.log("Saved data/raw/colors-page.json");
