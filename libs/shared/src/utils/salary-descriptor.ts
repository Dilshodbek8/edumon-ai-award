import type { TFunction } from 'i18next';
import type { SalaryLineItemDescriptor } from '../types/salary/salary-calculation';

/**
 * Format a number with a thousands separator. The `Intl` API isn't used here
 * because every locale this app supports renders salaries in `uz-UZ` style
 * regardless of UI language (the figure is the figure).
 */
function fmt(n: number): string {
	if (!Number.isFinite(n)) return String(n);
	const sign = n < 0 ? '-' : '';
	const abs = Math.abs(n);
	const fixed = Number.isInteger(abs) ? abs.toFixed(0) : abs.toFixed(2);
	const [whole, frac] = fixed.split('.');
	const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
	return frac ? `${sign}${grouped}.${frac}` : `${sign}${grouped}`;
}

function joinMonths(
	months: Array<{ period: string; days: number; daysInMonth: number }>,
): string {
	return months.map((m) => `${m.period}: ${m.days}/${m.daysInMonth}`).join(', ');
}

/**
 * Localize a `SalaryLineItemDescriptor` into a human string. The backend
 * now emits `descriptor` on every line item; an absent or unknown shape
 * means the row was persisted before the descriptor column existed (or
 * something pathological happened) — render an em-dash placeholder.
 */
export function renderLineItemDescriptor(
	descriptor: SalaryLineItemDescriptor | undefined | null,
	t: TFunction,
): string {
	if (!descriptor) return '—';

	switch (descriptor.kind) {
		case 'BASE_SALARY_FIXED':
			return t("Qat'iy maosh {{rate}} so'm — {{breakdown}}", {
				rate: fmt(descriptor.rate),
				breakdown: joinMonths(descriptor.months),
			});

		case 'PER_LESSON_HOURLY':
			return t('Dars uchun {{minutes}} daqiqa × {{rate}}', {
				minutes: descriptor.minutes,
				rate: fmt(descriptor.rate),
			});

		case 'PER_STUDENT_MONTHLY':
			return t(
				'Har bir talaba uchun {{rate}} / {{lessonsInMonth}} dars ({{period}})',
				{
					rate: fmt(descriptor.rate),
					lessonsInMonth: descriptor.lessonsInMonth,
					period: descriptor.period,
				},
			);

		case 'REVENUE_SHARE': {
			const pct = (descriptor.percentage * 100).toFixed(0);
			return t(
				'{{percentage}}% × {{base}} / {{lessonsInMonth}} dars ({{period}})',
				{
					percentage: pct,
					base: fmt(descriptor.base),
					lessonsInMonth: descriptor.lessonsInMonth,
					period: descriptor.period,
				},
			);
		}

		case 'HOURLY_ATTENDANCE':
			return t('{{date}} — {{hours}} soat × {{rate}}', {
				date: descriptor.date,
				hours: descriptor.hours,
				rate: fmt(descriptor.rate),
			});

		case 'HOLIDAY_PAID':
			return t(
				"{{date}} — bayram kuni (to'lanadigan): {{hours}} soat × {{rate}}",
				{
					date: descriptor.date,
					hours: descriptor.hours,
					rate: fmt(descriptor.rate),
				},
			);

		case 'NORM_HOURS':
			return t("{{date}} — norma bo'yicha: {{hours}} soat × {{rate}}", {
				date: descriptor.date,
				hours: descriptor.hours,
				rate: fmt(descriptor.rate),
			});

		case 'ADVANCE_DEDUCTION':
			return descriptor.date
				? t("To'langan avans — {{date}}", { date: descriptor.date })
				: t("To'langan avans");

		case 'MANUAL':
			return descriptor.reason
				? descriptor.reason
				: t("Qo'lda kiritilgan o'zgarish");

		default:
			return '—';
	}
}
