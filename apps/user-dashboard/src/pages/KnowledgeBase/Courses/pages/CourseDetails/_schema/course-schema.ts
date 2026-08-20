import type { TFunction } from 'i18next';
import { z } from 'zod';

export const courseSchema = (t: TFunction) =>
	z.object({
		name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2 belgi'),
			})
			.refine(
				(value) => {
					// Check if the value starts with a number
					const startsWithNumber = /^\d/.test(value);
					// Ensure the value is not only a number
					const isOnlyNumber = /^\d+$/.test(value);

					// If it starts with a number and is only a number, fail the validation
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			)
			.refine((value) => value.trim().split(/\s+/).filter(Boolean).length >= 1, {
				message: t('Kamida 1 belgi'),
			})
			.refine((value) => value.trim().split(/\s+/).filter(Boolean).length <= 250, {
				message: t('Max 250 belgi'),
			}),
		can_be_shared: z
			.boolean({
				required_error: t('Majburiy maydon'),
			})
			.default(true),
	});

export type CourseSchemaType = z.infer<ReturnType<typeof courseSchema>>;
