import { z } from 'zod';

/**
 * Discriminated union — each method owns its own metadata shape.
 * Adding a new method = new variant, no branching in forms.
 */
export const checkInSchema = z.discriminatedUnion('method', [
	z.object({
		student_id: z.string().uuid(),
		branch_id: z.string().uuid(),
		method: z.literal('MANUAL'),
		metadata: z.object({ note: z.string().max(500).optional() }).optional(),
	}),
	z.object({
		student_id: z.string().uuid(),
		branch_id: z.string().uuid(),
		method: z.literal('FACEID'),
		metadata: z.object({
			confidence: z.number().min(0).max(1),
			device_id: z.string().min(1),
			photo_ref: z.string().optional(),
		}),
	}),
]);

export type CheckInInput = z.infer<typeof checkInSchema>;
