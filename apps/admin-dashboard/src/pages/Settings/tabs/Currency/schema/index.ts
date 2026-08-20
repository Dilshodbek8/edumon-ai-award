import { CurrencyEnums } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export default function createCurrencySchema(t: TFunction) {
	return z.object({
		currency_code: z.nativeEnum(CurrencyEnums, {
			required_error: t('Valyuta kodi kiritilishi shart'),
			invalid_type_error: t("Valyuta kodi matn ko'rinishida bo'lishi kerak"),
		}),
		currency_name_uz: z
			.string({
				required_error: t("Valyuta nomi (o'zbekcha) kiritilishi shart"),
			})
			.min(1, t("Valyuta nomi (o'zbekcha) kamida 1 ta belgi bo'lishi kerak")),
		currency_name_ru: z
			.string({
				required_error: t('Valyuta nomi (ruscha) kiritilishi shart'),
			})
			.min(1, t("Valyuta nomi (ruscha) kamida 1 ta belgi bo'lishi kerak")),
		currency_name_en: z
			.string({
				required_error: t('Valyuta nomi (inglizcha) kiritilishi shart'),
			})
			.min(1, t("Valyuta nomi (inglizcha) kamida 1 ta belgi bo'lishi kerak")),
		minimal_currency_pair_name_uz: z
			.string({
				required_error: t("Valyuta juftligi nomi (o'zbekcha) kiritilishi shart"),
			})
			.min(
				1,
				t("Valyuta juftligi nomi (o'zbekcha) kamida 1 ta belgi bo'lishi kerak"),
			),
		minimal_currency_pair_name_ru: z
			.string({
				required_error: t('Valyuta juftligi nomi (ruscha) kiritilishi shart'),
			})
			.min(
				1,
				t("Valyuta juftligi nomi (ruscha) kamida 1 ta belgi bo'lishi kerak"),
			),
		minimal_currency_pair_name_en: z
			.string({
				required_error: t('Valyuta juftligi nomi (inglizcha) kiritilishi shart'),
			})
			.min(
				1,
				t("Valyuta juftligi nomi (inglizcha) kamida 1 ta belgi bo'lishi kerak"),
			),
		conversion_rate: z.coerce
			.number({
				required_error: t('Konvertatsiya kursi kiritilishi shart'),
				invalid_type_error: t("Konvertatsiya kursi raqam bo'lishi kerak"),
			})
			.min(1, t("Konvertatsiya kursi kamida 1 bo'lishi kerak")),
	});
}

export type CurrencySchema = z.infer<ReturnType<typeof createCurrencySchema>>;
