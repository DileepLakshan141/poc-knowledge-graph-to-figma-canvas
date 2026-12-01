import type { Plan } from "../plan/plan-schema";

export type Violation = { rule: string; screen: string; message: string };
export type TokenValues = ReadonlyMap<string, string>;
export type RuleCheck = (plan: Plan, tokens: TokenValues) => Violation[];

type Element = Plan["screens"][number]["elements"][number];
type Screen = Plan["screens"][number];

function checkEachElement(
  rule: string,
  problem: (element: Element, tokens: TokenValues) => string | undefined,
): RuleCheck {
  return (plan, tokens) =>
    plan.screens.flatMap((screen) =>
      screen.elements.flatMap((element) => {
        const message = problem(element, tokens);
        return message
          ? [
              {
                rule,
                screen: screen.id,
                message: `${element.label}: ${message}`,
              },
            ]
          : [];
      }),
    );
}

const deleteIsDestructive = checkEachElement("R1", (element) =>
  element.intent === "delete" && element.variant !== "destructive"
    ? "a delete action must be destructive"
    : undefined,
);

const buttonIsTallEnough = checkEachElement("R5", (element, tokens) => {
  if (element.component !== "Button") return undefined;
  const height = Number(tokens.get(element.height ?? ""));
  return height >= 48 ? undefined : "needs a height token of at least 48 px";
});

const onlyTokens = checkEachElement("R6", (element, tokens) => {
  const raw = [element.background, element.textColor, element.height].filter(
    (name) => name !== undefined && !tokens.has(name),
  );
  return raw.length > 0 ? `not a token: ${raw.join(", ")}` : undefined;
});

function checkEachScreen(
  rule: string,
  problem: (screen: Screen) => string | undefined,
): RuleCheck {
  return (plan) =>
    plan.screens.flatMap((screen) => {
      const message = problem(screen);
      return message ? [{ rule, screen: screen.id, message }] : [];
    });
}

const deleteIsConfirmed = checkEachScreen("R2", (screen) =>
  screen.id !== "ConfirmDelete" &&
  screen.elements.some(
    (element) =>
      element.intent === "delete" && element.goesTo !== "ConfirmDelete",
  )
    ? "delete must open the confirmation screen first"
    : undefined,
);

const confirmationHasCancel = checkEachScreen("R3", (screen) => {
  if (screen.id !== "ConfirmDelete") return undefined;
  const hasCancel = screen.elements.some(
    (element) =>
      element.intent === "cancel" &&
      element.variant === "secondary" &&
      element.goesTo === "SavedAddresses",
  );
  return hasCancel
    ? undefined
    : "needs a secondary Cancel button that goes back";
});

const oneMainButton = checkEachScreen("R4", (screen) => {
  const main = screen.elements.filter(
    (element) =>
      element.variant === "primary" || element.variant === "destructive",
  );
  return main.length > 1
    ? `has ${main.length} primary or destructive buttons`
    : undefined;
});

export const ruleChecks: RuleCheck[] = [
  deleteIsDestructive,
  deleteIsConfirmed,
  confirmationHasCancel,
  oneMainButton,
  buttonIsTallEnough,
  onlyTokens,
];
