import { PermissionAction } from '@esm-front/shared';
import { Scope } from '@esm-front/shared';
import { PermissionType } from '@esm-front/shared/enum';
import { baseNameSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';
export const permissionSchema = (t: TFunction) => {
	const base_name_schema = z.object(baseNameSchema(t, 'Ruxsat'));
	return base_name_schema.extend({
		description_uz: z.string().optional().nullish(),
		description_ru: z.string().optional().nullish(),
		description_en: z.string().optional().nullish(),
		parent_id: z.string().min(2, {
			message: t('Majburiy maydon'),
		}),
		permission_action: z.nativeEnum(PermissionAction, {
			required_error: t('Ruxsat amalini tanlang'),
		}),
		permission_type: z.nativeEnum(PermissionType, {
			required_error: t('Ruxsat turini tanlang'),
		}),
		scope: z.nativeEnum(Scope, {
			required_error: t('Qamrovni tanlang'),
		}),
		related_permissions: z.array(z.string()).optional(),
	});
};

export type PermissionSchema = z.infer<ReturnType<typeof permissionSchema>>;

export const resetToDefaultPermissionSchema = () => {
	return {
		name_uz: undefined,
		name_ru: undefined,
		name_en: undefined,
		description_uz: undefined,
		description_ru: undefined,
		description_en: undefined,
		parent_id: undefined,
		permission_action: undefined,
		permission_type: undefined,
		scope: undefined,
		related_permissions: undefined,
	};
};
