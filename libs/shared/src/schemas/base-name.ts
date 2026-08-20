import type { TFunction } from 'i18next';
import { z } from 'zod';

const nameFields = ['name_uz', 'name_ru', 'name_en'] as const;

type Foo = {
	[key in (typeof nameFields)[number]]: z.ZodEffects<z.ZodString>;
};

export const baseNameSchema = (
	t: TFunction,
	errorNameFieldName?: string,
): Foo =>
	nameFields.reduce((acc, field) => {
		acc[field.toLowerCase() as keyof Foo] = z
			.string({
				required_error: t(
					`${errorNameFieldName ? errorNameFieldName : field} majburiy maydon`,
				),
			})
			.max(100, {
				message: t(
					`${errorNameFieldName ? errorNameFieldName : field} 100 ta belgi`,
				),
			})
			.min(2, {
				message: t(
					`${errorNameFieldName ? errorNameFieldName : field} minimal 2ta belgi`,
				),
			})
			.refine((value) => value.trim().length > 0, {
				message: t(
					`${
						errorNameFieldName ? errorNameFieldName : field
					} faqat bo'sh joylardan iborat bo'lishi mumkin emas`,
				),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			) as unknown as z.ZodEffects<z.ZodString, string, string>;
		return acc;
	}, {} as Foo);
