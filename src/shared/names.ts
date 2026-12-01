import { z } from "zod";

export const ComponentName = z.enum(["Button", "ListItem", "ScreenTitle"]);
export const ScreenId = z.enum(["SavedAddresses", "ConfirmDelete"]);
