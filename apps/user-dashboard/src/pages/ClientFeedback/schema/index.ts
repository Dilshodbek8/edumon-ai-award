import { ClientFeedbackType } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const feedbackFormSchema = (t: TFunction) =>
	z.object({
		type: z.nativeEnum(ClientFeedbackType, {
			required_error: t('Turini tanlang'),
		}),
		title: z
			.string()
			.trim()
			.min(3, t('Sarlavha kamida 3 ta belgidan iborat'))
			.max(200, t('Sarlavha 200 belgidan oshmasligi kerak')),
		description: z
			.string()
			.trim()
			.min(10, t('Tavsif kamida 10 ta belgidan iborat')),
		attachment_urls: z.array(z.string().url()).optional().default([]),
	});

export type FeedbackFormSchemaType = z.infer<
	ReturnType<typeof feedbackFormSchema>
>;
