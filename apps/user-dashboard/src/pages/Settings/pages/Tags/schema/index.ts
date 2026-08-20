import { TagType } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const tagsFormSchema = (t: TFunction) => {
	return z.object({
		type: z.nativeEnum(TagType, {
			required_error: t('Majburiy maydon'),
		}),
		tagName: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, t('Minimal 2ta belgi'))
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
			),
		color: z.string({ required_error: t('Majburiy maydon') }),
	});
};

export type TagsFormSchemaType = z.infer<ReturnType<typeof tagsFormSchema>>;
