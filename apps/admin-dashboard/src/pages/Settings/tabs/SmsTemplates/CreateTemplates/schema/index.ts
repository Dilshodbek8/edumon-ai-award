import {
	ClientAutoSmsTemplatesType,
	SmsTemplatePlaceholders,
	SmsTemplateType,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function templatesSchema(t: TFunction) {
	return z.object({
		template_text: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.min(1, { message: t('Majburiy maydon') }),
		sms_template_type: z.nativeEnum(SmsTemplateType, {
			required_error: t('Majburiy maydon'),
		}),
		placeholders: z
			.array(z.nativeEnum(SmsTemplatePlaceholders), {
				required_error: t('Majburiy maydon'),
			})
			.refine((value) => value.length > 0, {
				message: t('Majburiy maydon'),
			}),
		full_text_for_provider_moderation: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.min(1, {
				message: t('Majburiy maydon'),
			}),
		type: z.nativeEnum(ClientAutoSmsTemplatesType, {
			required_error: t('Majburiy maydon'),
		}),
	});
}

export type TemplatesFormSchemeType = z.infer<
	ReturnType<typeof templatesSchema>
>;
