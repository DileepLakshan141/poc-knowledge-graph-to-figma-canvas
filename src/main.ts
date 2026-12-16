import { readFileSync } from "node:fs";
import { TokenLoader } from "./tokens/token-loader";
import dotenv from "dotenv";

dotenv.config();

const loader = new TokenLoader((path) => readFileSync(path, "utf8"));

for (const { name, value } of loader.load("data/tokens.json")) {
  console.log(`${name} = ${value}`);
}
