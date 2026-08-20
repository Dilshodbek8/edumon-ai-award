import { Scope } from '@esm-front/shared';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const permissionSectionSchema = (t: TFunction) => {
	const baseSchema = z.object(baseNameSchema(t, "Ruxsatlar bo'limi"));
	return baseSchema.extend({
		scope: z
			.nativeEnum(Scope, {
				required_error: t('Qamrovni tanlang'),
			})
			.default(Scope.OUTER),
		order: z.number().optional().default(0),
	});
};

export type PermissionGroupSchema = z.infer<
	ReturnType<typeof permissionSectionSchema>
>;
