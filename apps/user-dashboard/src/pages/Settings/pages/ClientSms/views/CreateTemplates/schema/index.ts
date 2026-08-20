import { SmsTemplatePlaceholders } from '@esm-front/shared';
import { SmsTemplateType } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function templatesSchema(t: TFunction) {
	return z
		.object({
			template_text: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(1, { message: t('Majburiy maydon') }),
			sms_template_type: z
				.nativeEnum(SmsTemplateType, {
					required_error: t('Majburiy maydon'),
				})
				.default(SmsTemplateType.GROUP),
			placeholders: z
				.array(z.nativeEnum(SmsTemplatePlaceholders), {
					required_error: t('Majburiy maydon'),
				})
				.refine((value) => value.length > 0, {
					message: t('Majburiy maydon'),
				}),
			full_text_for_provider_moderation: z.string().optional(),
			branches: z.array(z.string(), {
				required_error: t('Majburiy maydon'),
			}),
			send_to_sms_provider: z
				.boolean({
					required_error: t('Majburiy maydon'),
				})
				.default(false),
		})
		.superRefine((data, ctx) => {
			if (data.send_to_sms_provider && !data.full_text_for_provider_moderation) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['full_text_for_provider_moderation'],
				});
			}
		});
}

export type TemplatesFormSchemeType = z.infer<
	ReturnType<typeof templatesSchema>
>;
