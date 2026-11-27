import { z } from "zod";

const defaultOrderHistoryLimit = 15;
const maxOrderHistoryLimit = 50;

export const orderIdRouteParamSchema = z.object({
  orderId: z.coerce.number().int().positive(),
});

export const getOrderQuerySchema = z.object({
  guest_email: z
    .string()
    .trim()
    .pipe(z.email().max(255))
    .optional(),
});

export const listOrdersQuerySchema = z.object({
  limit: z
    .preprocess(
      (value) => {
        if (value === undefined || value === null || value === "") {
          return defaultOrderHistoryLimit;
        }
        return value;
      },
      z.coerce.number().int().positive().max(maxOrderHistoryLimit),
    )
    .default(defaultOrderHistoryLimit),
});

const orderLineItemSchema = z.object({
  product_id: z.coerce.number().int().positive(),
  qty: z.coerce.number().int().positive(),
});

export const createOrderBodySchema = z
  .object({
    items: z.array(orderLineItemSchema).min(1),
    delivery_mode: z.enum(["pickup", "delivery"]),
    id_area: z
      .preprocess(
        (value) => (value === undefined || value === "" ? null : value),
        z.coerce.number().int().positive().nullable(),
      )
      .optional(),
    address: z.string().trim().max(500).nullable().optional(),
    guest_email: z
      .string()
      .trim()
      .pipe(z.email().max(255))
      .optional(),
  })
  .superRefine((body, context) => {
    if (body.delivery_mode === "delivery") {
      if (body.id_area == null) {
        context.addIssue({
          code: "custom",
          message: "id_area is required when delivery_mode is delivery",
          path: ["id_area"],
        });
      }
      const trimmedAddress = body.address?.trim();
      if (!trimmedAddress) {
        context.addIssue({
          code: "custom",
          message: "address is required when delivery_mode is delivery",
          path: ["address"],
        });
      }
    }

    if (body.delivery_mode === "pickup") {
      if (body.id_area != null) {
        context.addIssue({
          code: "custom",
          message: "id_area must not be set for pickup",
          path: ["id_area"],
        });
      }
      if (body.address?.trim()) {
        context.addIssue({
          code: "custom",
          message: "address must not be set for pickup",
          path: ["address"],
        });
      }
    }
  });