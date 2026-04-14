import { z } from 'zod';

const optionalText = z
  .string()
  .trim()
  .max(120, 'Keep this under 120 characters')
  .optional()
  .or(z.literal(''))
  .transform((value) => value?.trim() ?? '');

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().min(2, 'Last name is required'),
  country: optionalText,
  state: optionalText,
  address: z
    .string()
    .trim()
    .max(240, 'Keep the address under 240 characters')
    .optional()
    .or(z.literal(''))
    .transform((value) => value?.trim() ?? ''),
});

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
