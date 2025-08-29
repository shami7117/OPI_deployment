import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(2).max(120),
  managerId: z.string().optional(),
});

export const createStreamSchema = z.object({
  name: z.string().min(2).max(120),
  projectId: z.string(),
  managerId: z.string().optional(),
});
