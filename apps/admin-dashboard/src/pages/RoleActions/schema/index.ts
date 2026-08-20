import type { PermissionAction } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const rolesFormSchema = (t: TFunction) =>
	z.object({
		name: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
		description: z.string().optional(),
		permissions: z.array(z.string()).optional(),
	});

export type rolesFormSchemaType = z.infer<ReturnType<typeof rolesFormSchema>>;

export interface PermissionType {
	id: string;
	permission_action: PermissionAction;
	permission_group: string;
}
