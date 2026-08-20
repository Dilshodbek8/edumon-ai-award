import { languageSchema } from '@esm-front/shared/schema';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function blogSchema(t: TFunction) {
	return z.object({
		title_uz: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		title_ru: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		title_en: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		content_uz: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		content_ru: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		content_en: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t("Kamida 1 belgidan kam bo'lmasin"),
		}),
		lang: z
			.array(languageSchema, {
				required_error: t('Majburiy maydon'),
			})
			.min(1, {
				message: t('Ushbu maydon kamida 1 ta tildan iborat boʻlishi kerak.'),
			}),
		img: z
			.custom<File>((v) => v instanceof File, {
				message: t('Majburiy maydon'),
			})
			.or(z.string({ required_error: t('Majburiy maydon') })),
	});
}

export type TBlogSchema = z.infer<ReturnType<typeof blogSchema>>;
