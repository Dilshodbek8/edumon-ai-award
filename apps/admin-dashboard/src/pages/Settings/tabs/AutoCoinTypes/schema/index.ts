import { AutoCoinTypeEnum } from '@esm-front/shared';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const autoCoinTypeFormSchema = (t: TFunction) => {
	const base_name_schema = z.object(baseNameSchema(t, 'Auto coin turi'));
	return base_name_schema.extend({
		description_uz: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
		description_ru: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
		description_en: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
		type: z.nativeEnum(AutoCoinTypeEnum, {
			required_error: t('Majburiy maydon'),
		}),
	});
};

export type AutoCoinFormSchemaType = z.infer<
	ReturnType<typeof autoCoinTypeFormSchema>
>;
