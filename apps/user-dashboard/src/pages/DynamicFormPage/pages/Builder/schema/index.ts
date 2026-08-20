import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const formSchema = z.object({
	name: z
		.string({ required_error: 'Majburiy maydon' })
		.min(2, {
			message: "Kamida 2 belgi bo'lishi kerak",
		})
		.max(100, { message: 'Max. 100 belgi' }),
	surname: z
		.string({ required_error: 'Majburiy maydon' })
		.min(2, {
			message: "Kamida 2 belgi bo'lishi kerak",
		})
		.max(100, { message: 'Max. 100 belgi' }),

	comment: z
		.string()
		.max(1000, { message: 'ushbu maydon 1000 ta belgi' })
		.optional(),
	phone_number: z
		.string({ required_error: 'Majburiy maydon' })
		.min(2, { message: 'Telefon raqam majburiy maydon' })
		.refine((data) => isValidPhoneNumber(data), {
			message: "Telefon raqam noto'g'ri",
		}),
	course_field_values: z.any({ required_error: 'Majburiy maydon' }),
});

export type FormStaticFieldsType = z.infer<typeof formSchema>;
