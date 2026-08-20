import { z } from 'zod';

export const userFilterSchema = () =>
	z.object({
		user_type: z.string().optional(),
	});

export type userFilterFormSchemaType = z.infer<
	ReturnType<typeof userFilterSchema>
>;
