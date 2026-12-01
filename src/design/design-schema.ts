import { z } from "zod";
import { ComponentName, ScreenId } from "../shared/names";

const VariantSchema = z.object({
  name: z.enum(["primary", "secondary", "destructive"]),
  background: z.string(),
  text: z.string(),
});

const ComponentSchema = z.object({
  name: ComponentName,
  heightToken: z.string().optional(),
  variants: z.array(VariantSchema),
});

const ScreenSchema = z.object({
  id: ScreenId,
  title: z.string(),
  components: z.array(ComponentName),
  next: z.array(ScreenId),
});

export const DesignSchema = z.object({
  components: z.array(ComponentSchema),
  screens: z.array(ScreenSchema),
});

export type Design = z.infer<typeof DesignSchema>;
