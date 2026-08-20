import { UsageType } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function planUsageTypesSchema(t: TFunction) {
	return z.object({
		description_uz: z.string({
			required_error: t('Majburiy maydon'),
		}),
		description_ru: z.string({ required_error: t('Majburiy maydon') }),
		description_en: z.string({ required_error: t('Majburiy maydon') }),
		measurement_unit_uz: z.string({
			required_error: t('Majburiy maydon'),
		}),
		measurement_unit_ru: z.string({ required_error: t('Majburiy maydon') }),
		measurement_unit_en: z.string({ required_error: t('Majburiy maydon') }),
		usage_type: z.enum(Object.values(UsageType) as [string, ...string[]], {
			required_error: t('Majburiy maydon'),
		}),
		is_renewable: z.boolean({
			required_error: t('Majburiy maydon'),
		}),
	});
}

export type PlanUsageSchemaTypes = z.infer<
	ReturnType<typeof planUsageTypesSchema>
>;
