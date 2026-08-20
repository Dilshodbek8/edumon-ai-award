import { t } from 'i18next';
import type { Preset } from '../../../types';

export const presets: Preset[] = [
	{ name: 'last30', label: t('Last 30 days') },
	{ name: 'thisWeek', label: t('This Week') },
	{ name: 'lastWeek', label: t('Last Week') },
	{ name: 'lastYear', label: t('Last Year') },
	{ name: 'yesterday', label: t('Yesterday') },
];
