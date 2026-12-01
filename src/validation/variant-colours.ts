import type { RuleCheck } from "./rule-check";

export type VariantColours = ReadonlyMap<
  string,
  { background?: string; textColor?: string }
>;

export function variantColoursMatch(variants: VariantColours): RuleCheck {
  return (plan) =>
    plan.screens.flatMap((screen) =>
      screen.elements.flatMap((element) => {
        if (!element.variant) return [];

        const expected = variants.get(element.variant);
        const matches =
          element.background === expected?.background &&
          element.textColor === expected?.textColor;

        return matches
          ? []
          : [
              {
                rule: "VARIANT",
                screen: screen.id,
                message: `${element.label}: ${element.variant} must use ${expected?.background} and ${expected?.textColor}`,
              },
            ];
      }),
    );
}
