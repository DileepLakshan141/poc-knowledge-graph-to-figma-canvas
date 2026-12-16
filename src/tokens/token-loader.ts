import { TokenFileSchema } from "./token-schema";

export type Token = {
  name: string;
  value: string | number;
  role?: string;
  themes?: Record<string, string>;
};
export type ReadText = (path: string) => string;

export class TokenLoader {
  constructor(private readonly readText: ReadText) {}

  load(path: string): Token[] {
    const file = TokenFileSchema.parse(JSON.parse(this.readText(path)));

    return Object.entries(file).flatMap(([group, items]) =>
      Object.entries(items).map(([name, token]) => ({
        name: `${group}.${name}`,
        value: "hex" in token.$value ? token.$value.hex : token.$value.value,
        role: token.$description,
        themes: token.$themes,
      })),
    );
  }
}
