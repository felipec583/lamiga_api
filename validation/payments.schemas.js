import { z } from "zod";

export const orderIdRouteParamSchema = z.object({
  orderId: z.coerce.number().int().positive(),
});

export const checkoutSessionBodySchema = z.object({
  client: z.literal("mobile").optional(),
});