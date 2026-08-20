import { PlanFeatures } from '@esm-front/shared/enum';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function planFeaturesSchema(t: TFunction) {
	const extended = z.object(baseNameSchema(t, 'Plan feature'));
	return extended.extend({
		description_uz: z.string().optional(),
		description_ru: z.string().optional(),
		description_en: z.string().optional(),
		type: z.nativeEnum(PlanFeatures).optional(),
	});
}

export type PlanFeaturesSchemaType = z.infer<
	ReturnType<typeof planFeaturesSchema>
>;
