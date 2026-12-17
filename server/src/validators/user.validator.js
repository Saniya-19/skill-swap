import { z } from "zod";

export const updateMeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),
    bio: z
      .string()
      .trim()
      .max(300, "Bio cannot exceed 300 characters")
      .optional(),
  })
  .strict();

export const userIdParamsSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid user id"),
});
