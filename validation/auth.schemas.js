import { z } from "zod";

export const registerBodySchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z
    .string()
    .trim()
    .pipe(z.email().max(255)),
  password: z.string().min(8).max(128),
  address: z.string().trim().max(500).optional(),
});

export const loginBodySchema = z.object({
  email: z.string().trim().pipe(z.email().max(255)),
  password: z.string().min(8).max(128),
});