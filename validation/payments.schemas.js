import { z } from "zod";

export const orderIdRouteParamSchema = z.object({
  orderId: z.coerce.number().int().positive(),
});