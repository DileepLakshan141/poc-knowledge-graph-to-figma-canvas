import type { Design } from "./design-schema";

export function findUnknownTokens(
  design: Design,
  tokenNames: string[],
): string[] {
  const known = new Set(tokenNames);

  const used = design.components.flatMap((component) => [
    ...(component.heightToken ? [component.heightToken] : []),
    ...component.variants.flatMap((variant) => [
      variant.background,
      variant.text,
    ]),
  ]);

  return [...new Set(used.filter((name) => !known.has(name)))];
}
