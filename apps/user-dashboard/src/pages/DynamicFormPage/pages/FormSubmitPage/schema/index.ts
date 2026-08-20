import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const formSchema = (
	t: TFunction,
	isCourseRequired: boolean,
	_isMulti: boolean,
) =>
	z
		.object({
			name: z
				.string({ required_error: t('Majburiy maydon') })
				.min(2, {
					message: t("Kamida 2 belgi bo'lishi kerak"),
				})
				.max(100, {
					message: t('Max. 100 belgi'),
				}),
			surname: z.string({ required_error: t('Majburiy maydon') }).min(2, {
				message: t("Kamida 2 belgi bo'lishi kerak"),
			}),
			comment: z.string().optional(),
			phone_number: z
				.string({ required_error: t('Majburiy maydon') })
				.min(2, {
					message: t("Kamida 2 belgi bo'lishi kerak"),
				})
				.refine((data) => isValidPhoneNumber(data), {
					message: "Telefon raqam noto'g'ri",
				}),
			course_field_values: z
				.string({ required_error: t('Majburiy maydon') })
				.optional()
				.or(z.array(z.string({ required_error: t('Majburiy maydon') }))),
		})
		.superRefine(({ course_field_values }, ctx) => {
			if (isCourseRequired) {
				if (!course_field_values) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['course_field_values'],
					});
				}
			}
		});

export type FormStaticFieldsType = z.infer<ReturnType<typeof formSchema>>;
