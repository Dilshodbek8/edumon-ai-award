import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function groupPaymentFormSchema(t: TFunction) {
	const baseSchema = z.object(baseNameSchema(t, "Guruh to'lovlari"));
	return baseSchema.extend({
		description_uz: z.string().optional(),
		description_ru: z.string().optional(),
		description_en: z.string().optional(),
	});
}

export type GroupPaymentFormSchema = z.infer<
	ReturnType<typeof groupPaymentFormSchema>
>;
