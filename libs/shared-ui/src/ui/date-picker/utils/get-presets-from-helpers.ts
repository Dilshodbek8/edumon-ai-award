import type { DateRange } from '../../../types';
import { presets } from '../constants/presets';

export const getPresetRange = (presetName: string): DateRange => {
	const preset = presets.find(({ name }) => name === presetName);
	if (!preset) throw new Error(`Unknown date range preset: ${presetName}`);
	const from = new Date();
	const to = new Date();
	const first = from.getDate() - from.getDay();

	switch (preset.name) {
		case 'yesterday':
			from.setDate(from.getDate() - 1);
			to.setDate(to.getDate() - 1);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
		case 'last30':
			from.setDate(from.getDate() - 29);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
		case 'thisWeek':
			from.setDate(first);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
		case 'lastWeek':
			from.setDate(from.getDate() - 7 - from.getDay());
			to.setDate(to.getDate() - to.getDay() - 1);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
		case 'thisMonth':
			from.setDate(1);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
		case 'lastYear':
			from.setFullYear(from.getFullYear() - 1);
			from.setHours(0, 0, 0, 0);
			to.setHours(23, 59, 59, 999);
			break;
	}

	return { from, to };
};
