import { Scope } from '@esm-front/shared';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const permissionGroupSchema = (t: TFunction) => {
	const baseSchema = z.object(baseNameSchema(t, 'Ruxsatlar guruhi'));
	return baseSchema.extend({
		scope: z
			.nativeEnum(Scope, {
				required_error: t('Qamrovni tanlang'),
			})
			.default(Scope.OUTER),
		parent_id: z.string({
			required_error: t('Ruxsatni tanlang'),
		}),
	});
};

export type PermissionGroupSchema = z.infer<
	ReturnType<typeof permissionGroupSchema>
>;
