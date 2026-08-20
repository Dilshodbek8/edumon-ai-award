import { CreatorType } from '@esm-front/shared';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const paymentMethodsSchema = (t: TFunction) => {
	const baseSchema = z.object(baseNameSchema(t));
	return baseSchema.extend({
		creator_type: z
			.nativeEnum(CreatorType, {
				required_error: t('Majburiy maydon'),
			})
			.default(CreatorType.ADMINISTRATION),
	});
};

export type PaymentMethodsSchemaType = z.infer<
	ReturnType<typeof paymentMethodsSchema>
>;
