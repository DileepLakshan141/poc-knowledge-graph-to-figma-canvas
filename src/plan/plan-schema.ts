import { z } from "zod";
import { ComponentName, ScreenId } from "../shared/names";

const ElementSchema = z.strictObject({
  component: ComponentName,
  label: z.string(),
  variant: z.enum(["primary", "secondary", "destructive"]).optional(),
  intent: z.enum(["delete", "cancel"]).optional(),
  goesTo: ScreenId.optional(),
  background: z.string().optional(),
  textColor: z.string().optional(),
  height: z.string().optional(),
});

export const PlanSchema = z.strictObject({
  screens: z
    .array(
      z.strictObject({ id: ScreenId, elements: z.array(ElementSchema).min(1) }),
    )
    .min(1),
});

export type Plan = z.infer<typeof PlanSchema>;
