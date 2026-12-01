import { PlanSchema } from "../plan/plan-schema";
import { ruleChecks, type TokenValues, type Violation } from "./rule-check";

export function checkPlan(
  input: unknown,
  tokens: TokenValues,
  checks = ruleChecks,
): Violation[] {
  const plan = PlanSchema.parse(input);
  return checks.flatMap((check) => check(plan, tokens));
}
