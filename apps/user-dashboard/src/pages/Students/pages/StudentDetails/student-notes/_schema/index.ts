import type { TFunction } from 'i18next';
import { z } from 'zod';
export function studentNotesSchema(t: TFunction) {
	return z.object({
		description: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.min(2, {
				message: t('Kamida 2ta belgi'),
			})
			.refine((value) => value.trim() !== '', {
				message: t('Majburiy maydon'),
			}),
	});
}

export type StudentNotesFormSchemaType = z.infer<
	ReturnType<typeof studentNotesSchema>
>;
