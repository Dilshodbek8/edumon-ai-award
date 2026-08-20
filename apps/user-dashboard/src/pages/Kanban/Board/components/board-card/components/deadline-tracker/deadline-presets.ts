import { addDays, addWeeks, endOfWeek } from 'date-fns';
import { t } from 'i18next';

export interface PresetOption {
	label: string;
	value: Date;
	description?: string;
}

function setEndOfDay(date: Date): Date {
	const d = new Date(date);
	d.setHours(23, 55, 0, 0); // set to 23:55 so minutes are in 5-minute steps
	return d;
}

const now = new Date();

export const presetOptions: PresetOption[] = [
	{
		label: t('Bugun'),
		value: setEndOfDay(now),
		description: t('Kun oxirigacha'),
	},
	{
		label: t('Ertaga'),
		value: setEndOfDay(addDays(now, 1)),
		description: t('Ertaga kun oxirigacha'),
	},
	{
		label: t('3 kun ichida'),
		value: setEndOfDay(addDays(now, 3)),
		description: t('3 kun ichida'),
	},
	{
		label: t('7 kun ichida'),
		value: setEndOfDay(addDays(now, 7)),
		description: t('7 kun ichida'),
	},
	{
		label: t('Hafta oxirida'),
		value: setEndOfDay(endOfWeek(now, { weekStartsOn: 1 })),
		description: t('Shu haftaning oxirigacha'),
	},
	{
		label: t('Keyingi hafta'),
		value: setEndOfDay(endOfWeek(addWeeks(now, 1), { weekStartsOn: 1 })),
		description: t('Keyingi hafta oxirigacha'),
	},
];
