import { ReqDemoOrgTypeEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export function requestDemoFilterSchema(t: TFunction) {
	return z.object({
		date: z
			.object({
				from_date: z.date({ required_error: t('Majburiy maydon') }),
				to_date: z.date({ required_error: t('Majburiy maydon') }),
			})
			.refine((x) => x.to_date >= x.from_date, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
}

export type TRequestDemoFilter = z.infer<
	ReturnType<typeof requestDemoFilterSchema>
>;

export function requestForDemoFormSchema(t: TFunction) {
	return z.object({
		first_name: z.string({
			required_error: t('Majburiy maydon'),
		}),
		last_name: z.string({
			required_error: t('Majburiy maydon'),
		}),
		org_type: z.nativeEnum(ReqDemoOrgTypeEnum, {
			required_error: t('Majburiy maydon'),
		}),
		org_name: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.min(2, {
				message: t("Kamida 2 belgi bo'lishi kerak"),
			})
			.max(100, {
				message: t('Max. 100 belgi'),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					return !startsWithNumber;
				},
				{ message: t('Tashkilot nomi ruxsat faqat raqam bilan boshlanmaydi') },
			),
		slot_id: z.string({ required_error: t('Majburiy maydon') }),
		phone: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
		number_of_students: z.string({
			required_error: t('Majburiy maydon'),
		}),
		start_date: z.date({}).optional(),
	});
}

export type TRequestForDemoForm = z.infer<
	ReturnType<typeof requestForDemoFormSchema>
>;
