import { z } from "zod";

const productCategoryValues = ["Pan", "Dulces", "Salados"];

export const listProductsQuerySchema = z.object({
  category: z.enum(productCategoryValues).optional(),
  maxPrice: z
    .preprocess(
      (value) => {
        if (value === undefined || value === null || value === "") {
          return undefined;
        }
        return value;
      },
      z.coerce.number().int().nonnegative().optional(),
    )
    .transform((maxPrice) => (maxPrice === 0 ? undefined : maxPrice)),
});