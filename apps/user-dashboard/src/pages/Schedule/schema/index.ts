import type { TFunction } from 'i18next';
import { format } from 'date-fns';
import { z } from 'zod';

// Extract the LOCAL calendar date and pin it to a UTC time boundary.
// e.g. "2026-03-31T19:00:00Z" (= Apr 1 in UTC+5) → "2026-04-01T00:00:00.000Z"
export function toStartOfDayUTC(input: Date | string): string {
	const d = typeof input === 'string' ? new Date(input) : input;
	return `${format(d, 'yyyy-MM-dd')}T00:00:00.000Z`;
}

export function toEndOfDayUTC(input: Date | string): string {
	const d = typeof input === 'string' ? new Date(input) : input;
	return `${format(d, 'yyyy-MM-dd')}T23:59:59.999Z`;
}

export const ScheduleFormSchema = (_t: TFunction) =>
	z.object({
		date: z
			.object({
				from_date: z.date().optional(),
				to_date: z.date().optional(),
			})
			.optional(),
		teacher_id: z.string().optional(),
	});

export type ScheduleFormSchemaType = z.infer<
	ReturnType<typeof ScheduleFormSchema>
>;
