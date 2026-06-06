import { z } from "zod";

export const createSportSchema = z.object({
  name: z.string().min(1, "Sport name is required").max(100),
  description: z.string().max(500).optional(),
  fee: z.coerce.number().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const updateSportSchema = createSportSchema.partial();

export type CreateSportInput = z.output<typeof createSportSchema>;
export type UpdateSportInput = z.infer<typeof updateSportSchema>;
