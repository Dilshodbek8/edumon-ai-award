import type { TFunction } from 'i18next';
import { z } from 'zod';

export function bookingSpecialDaysSchema(t: TFunction) {
	return z.object({
		date: z
			.object({
				from: z.date(),
				to: z.date(),
			})
			.refine((x) => x.to >= x.from, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
		is_working: z
			.boolean({ required_error: t('Majburiy maydon') })
			.default(false),
	});
}

export type BookingSpecialDaysType = z.infer<
	ReturnType<typeof bookingSpecialDaysSchema>
>;
