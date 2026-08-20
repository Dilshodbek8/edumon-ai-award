import type { TFunction } from 'i18next';
import { z } from 'zod';

export function salaryFilterSchema(t: TFunction) {
	return z.object({
		date: z
			.object({
				from: z
					.date({
						required_error: t('Majburiy maydon'),
					})
					.nullable(),
				to: z
					.date({
						required_error: t('Majburiy maydon'),
					})
					.nullable(),
			})
			.refine((x) => x.to! >= x.from!, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
}

export type SalaryFilterTypeSchema = z.infer<
	ReturnType<typeof salaryFilterSchema>
>;

// Bulk avans — N items, each with its own per-staff amount.
export function bulkAdvanceSchema(t: TFunction) {
	return z.object({
		items: z
			.array(
				z.object({
					staff_id: z.string({ required_error: t('Majburiy maydon') }),
					staff_name: z.string().optional(),
					amount: z
						.number({ required_error: t('Majburiy maydon') })
						.positive({ message: t("Summa 0 dan katta bo'lishi kerak") }),
					description: z
						.string()
						.max(1000, { message: t('Izoh 1000 ta belgi') })
						.optional(),
				}),
			)
			.min(1, { message: t('Kamida bitta xodim tanlanishi kerak') }),
	});
}

export type BulkAdvanceTypeSchema = z.infer<
	ReturnType<typeof bulkAdvanceSchema>
>;

export function salaryCreateSchema(t: TFunction) {
	return z.object({
		date: z.object(
			{
				from: z.date({
					required_error: t('Majburiy maydon'),
				}),
				to: z.date({
					required_error: t('Majburiy maydon'),
				}),
			},
			{ required_error: t('Majburiy maydon') },
		),
	});
}

export type SalarySampleTypeSchema = z.infer<
	ReturnType<typeof salaryCreateSchema>
>;
