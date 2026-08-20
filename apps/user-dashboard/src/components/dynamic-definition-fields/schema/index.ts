import {
	CreateDynamicFieldDefinitionDtoType,
	DynamicFieldDefinitionControllerFindAllTargetEntity,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export default function dynamicFieldSchema(
	t: TFunction,
	targetEntity: DynamicFieldDefinitionControllerFindAllTargetEntity | null,
	activeBranchId: string,
) {
	return z
		.object({
			branch_ids: z
				.array(z.string())
				.min(1, t('Majburiy maydon'))
				.default([activeBranchId]),
			label: z
				.string({ required_error: t('Majburiy maydon') })
				.min(1, t('Majburiy maydon')),
			type: z.nativeEnum(CreateDynamicFieldDefinitionDtoType, {
				required_error: t('Majburiy maydon'),
			}),
			required: z.boolean().default(false).optional(),
			is_active: z.boolean().default(true).optional(),
			options: z
				.array(
					z.object({
						label: z.string(),
						value: z.string(),
						field_id: z.string().optional(),
					}),
				)
				.default([])
				.optional(),
			target_entity: z
				.nativeEnum(DynamicFieldDefinitionControllerFindAllTargetEntity)
				.optional(),
		})
		.superRefine((data, ctx) => {
			// Require target_entity if not provided via props
			if (targetEntity === null && !data?.target_entity) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['target_entity'],
				});
			}

			if (
				data.type === CreateDynamicFieldDefinitionDtoType.SELECT ||
				data.type === CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
			) {
				if (!data.options || data.options.length === 0) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['options'],
					});
				} else {
					const seen = new Map<string, number[]>();
					data.options.forEach((opt, index) => {
						if (!opt.value && !opt.label) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								message: t("Iltimos maydonni to'liq to'ldiring"),
								path: ['options', index],
							});
						}

						if (!seen.has(opt.value)) {
							seen.set(opt.value, [index]);
						}
					});

					for (const [_, indices] of seen.entries()) {
						if (indices.length > 1) {
							indices.forEach((i) => {
								ctx.addIssue({
									code: z.ZodIssueCode.custom,
									message: t('Qiymatlar takrorlanmasligi kerak'),
									path: ['options', i, 'value'],
								});
							});
						}
					}
				}
			}
		});
}

export type DynamicFieldSchemaType = z.infer<
	ReturnType<typeof dynamicFieldSchema>
>;
