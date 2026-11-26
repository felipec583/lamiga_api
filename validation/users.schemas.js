import { z } from "zod";

export const updateProfileBodySchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    address: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional(),
  })
  .superRefine((body, context) => {
    if (body.name === undefined && body.address === undefined) {
      context.addIssue({
        code: "custom",
        message: "At least one of name or address must be provided",
      });
    }
  });