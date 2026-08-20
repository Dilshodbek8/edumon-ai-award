import { t } from 'i18next';
import { z } from 'zod';

export const languageFormSchema = () => {
	return z.object({
		code: z
			.string({ required_error: t('Til kodini kiriting') })
			.min(2, { message: t('Til kodi kamida 2 belgidan iborat bolishi kerak') })
			.max(5, { message: t('Til kodi 5 belgidan oshmasligi kerak') }),
		name_uz: z
			.string({ required_error: t("O'zbekcha nomini kiriting") })
			.min(2, { message: t('Nom kamida 2 belgidan iborat bolishi kerak') })
			.max(100, { message: t('Nom 100 belgidan oshmasligi kerak') }),
		name_ru: z
			.string({ required_error: t('Ruscha nomini kiriting') })
			.min(2, { message: t('Nom kamida 2 belgidan iborat bolishi kerak') })
			.max(100, { message: t('Nom 100 belgidan oshmasligi kerak') }),
		name_en: z
			.string({ required_error: t('Inglizcha nomini kiriting') })
			.min(2, { message: t('Nom kamida 2 belgidan iborat bolishi kerak') })
			.max(100, { message: t('Nom 100 belgidan oshmasligi kerak') }),
	});
};

export type LanguageFormSchemaType = z.infer<
	ReturnType<typeof languageFormSchema>
>;
