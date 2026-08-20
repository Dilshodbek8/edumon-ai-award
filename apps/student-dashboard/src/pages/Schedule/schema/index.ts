import type { TFunction } from 'i18next';
import { z } from 'zod';

export const ScheduleFormSchema = (_t: TFunction) =>
	z.object({
		date: z
			.object({
				from_date: z.date().optional(),
				to_date: z.date().optional(),
			})
			.optional(),
	});

export type ScheduleFormSchemaType = z.infer<
	ReturnType<typeof ScheduleFormSchema>
>;
