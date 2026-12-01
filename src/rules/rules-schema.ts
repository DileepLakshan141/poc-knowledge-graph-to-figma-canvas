import { z } from "zod";
import { ComponentName, ScreenId } from "../shared/names";

const Target = z.enum([...ComponentName.options, ...ScreenId.options]);

const RuleSchema = z.object({
  id: z.string().regex(/^R\d+$/),
  text: z.string().min(1),
  appliesTo: z.array(Target).min(1),
});

export const RuleFileSchema = z
  .array(RuleSchema)
  .refine(
    (rules) => new Set(rules.map((rule) => rule.id)).size === rules.length,
    {
      message: "Rule ids must be unique",
    },
  );

export type Rule = z.infer<typeof RuleSchema>;
