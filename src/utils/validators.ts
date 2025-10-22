import { z } from 'zod';

export const createStringSchema = z.object({
  value: z.string({ message: 'Field "value" is required' }).min(1, 'String value cannot be empty'),
});

export const filterQuerySchema = z.object({
  is_palindrome: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  min_length: z
    .string()
    .regex(/^\d+$/, 'min_length must be a positive integer')
    .transform(Number)
    .optional(),
  max_length: z
    .string()
    .regex(/^\d+$/, 'max_length must be a positive integer')
    .transform(Number)
    .optional(),
  word_count: z
    .string()
    .regex(/^\d+$/, 'word_count must be a positive integer')
    .transform(Number)
    .optional(),
  contains_character: z
    .string()
    .length(1, 'contains_character must be a single character')
    .optional(),
});

export const naturalLanguageQuerySchema = z.object({
  query: z.string().min(1, 'Query parameter is required'),
});

export type CreateStringInput = z.infer<typeof createStringSchema>;
export type FilterQuery = z.infer<typeof filterQuerySchema>;
export type NaturalLanguageQuery = z.infer<typeof naturalLanguageQuerySchema>;
