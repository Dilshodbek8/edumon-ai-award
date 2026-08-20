import { CreateDocMenuDtoType } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import z from 'zod';

export default function docsMenuSchema(t: TFunction) {
	const docsMenuTypeEnumValues = Object.values(CreateDocMenuDtoType);

	return z.object({
		title_uz: z
			.string({
				required_error: t('Menu nomi (uz) majburiy maydon'),
				invalid_type_error: t(
					"Menu nomi (uz) maydoni matn ko'rinishida bo'lishi kerak",
				),
			})
			.nonempty({ message: t('Majburiy maydon') })
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t("Bu maydon faqat raqam ko'rinishida bo'lmaydi"),
				},
			),
		title_ru: z
			.string({
				required_error: t('Menu nomi (ru) majburiy maydon'),
				invalid_type_error: t(
					"Menu nomi (ru) maydoni matn ko'rinishida bo'lishi kerak",
				),
			})
			.nonempty({ message: t('Majburiy maydon') })
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t("Bu maydon faqat raqam ko'rinishida bo'lmaydi"),
				},
			),
		title_en: z
			.string({
				required_error: t('Menu nomi (en) majburiy maydon'),
				invalid_type_error: t(
					"Menu nomi (en) maydoni matn ko'rinishida bo'lishi kerak",
				),
			})
			.nonempty({ message: t('Majburiy maydon') })
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t("Bu maydon faqat raqam ko'rinishida bo'lmaydi"),
				},
			),
		is_active: z
			.boolean({
				required_error: t('Faol yoki no-faol maydoni majburiy'),
				invalid_type_error: t(
					"Faol yoki no-faol maydoni boolean ko'rinishida bo'lishi kerak",
				),
				description: 'It is used to determine if the menu item is active or not',
			})
			.default(false),

		slug: z
			.string({
				required_error: t("Menu yo'nalishini kiritish majburiy"),
				invalid_type_error: t(
					"Menu yo'nalishi maydoni matn ko'rinishida bo'lishi kerak",
				),
				description: 'URL path for the menu item',
			})
			.optional(),

		icon: z
			.string({
				invalid_type_error: t("Icon maydoni matn ko'rinishida bo'lishi kerak"),
				description: 'Icon for the menu item',
			})
			.optional(),

		type: z
			.nativeEnum(CreateDocMenuDtoType, {
				required_error: t('Menu turi majburiy'),
				invalid_type_error: t(
					"Menu turi maydoni string ko'rinishida bo'lishi kerak",
				),
			})
			.default(docsMenuTypeEnumValues[0]),

		parent_id: z
			.string({
				invalid_type_error: t("Parent ID maydoni matn ko'rinishida bo'lishi kerak"),
				description: 'Parent ID for the menu item',
			})
			.optional(),
	});
}

export type DocsMenuSchema = z.infer<ReturnType<typeof docsMenuSchema>>;

export const docsMenuRefinerSchema = z.object({
	parent_id: z.string(),
	is_active: z.boolean(),
});

export type DocsMenuRefinerSchema = z.infer<typeof docsMenuRefinerSchema>;
