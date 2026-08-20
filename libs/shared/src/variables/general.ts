import type { TFunction } from 'i18next';
import { t } from 'i18next';
import type { DropzoneProps } from 'react-dropzone';
import {
	ExtendedBillingInterval,
	LeadStatusEnum,
	TransactionsTypeEnum,
} from '../enum';
import { getEnvironmentVariable } from '../utils/utilities';
const TOOLTIP_DURATION = 40;

const MAIN_COPY_HOOK_DURATION = 5000;

const TAKE_DATA_LIMIT = '1000';
const PAGE_START = '0';

const DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY = 'dynamic-form-dynamic-elements';

const ACTIONS_ICON_SIZE = 15;

const THEMES = { light: '', dark: '.dark' } as const;

const LANGUAGES = [
	{ value: 'uz', label: 'UZ', countryCode: 'UZ', flag: '🇺🇿' },
	{ value: 'en', label: 'EN', countryCode: 'GB', flag: '🇬🇧' },
	{ value: 'ru', label: 'RU', countryCode: 'RU', flag: '🇷🇺' },
] as const;

const scopeOptions = (t: TFunction) => [
	{
		label: t('Ichki'),
		value: 'INNER' as const,
	},
	{
		label: t('Tashqi'),
		value: 'OUTER' as const,
	},
];

export enum LanguagesEnum {
	UZ = 'uz',
	EN = 'en',
	RU = 'ru',
}

const typeMap = {
	[TransactionsTypeEnum.TRANSFER]: TransactionsTypeEnum.PENALTY,
	[TransactionsTypeEnum.INCOME]: TransactionsTypeEnum.INCOME,
	[TransactionsTypeEnum.OUTCOME]: TransactionsTypeEnum.OUTCOME,
	[TransactionsTypeEnum.PENALTY]: TransactionsTypeEnum.PENALTY,
	[TransactionsTypeEnum.VAUCHER]: TransactionsTypeEnum.VAUCHER,
};

export const relationsOptions = (t: TFunction) => [
	{ label: t('Onasi'), value: 'MOTHER' },
	{ label: t('Otasi'), value: 'FATHER' },
	{ label: t('Boshqa'), value: 'OTHER' },
];

export const SHARED_DYNAMIC_FORM_CONTENT_TEMPLATE = [
	{ dynamicFields: [], formValues: {} },
	{
		standardFields: {
			showCourseField: true,
			showCommentField: true,
		},
	},
];

export const BASE_URL =
	getEnvironmentVariable('BASE_URL') || 'https://edumon.uz';

export {
	ACTIONS_ICON_SIZE,
	DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY,
	LANGUAGES,
	MAIN_COPY_HOOK_DURATION,
	PAGE_START,
	scopeOptions,
	TAKE_DATA_LIMIT,
	THEMES,
	TOOLTIP_DURATION,
	typeMap,
};

export const EXCEL_ACCEPT: DropzoneProps['accept'] = {
	'text/csv': ['.csv'],
	'application/vnd.ms-excel': ['.xls'],
	'application/vnd.openxmlformats-officedocument.spreadCredenzaml.Credenza': [
		'.xlsx',
	],
};

export const AI_TUTOR_COURSE_DIFFICULTY = {
	BEGINNER: t("Boshlang'ich"),
	INTERMEDIATE: t("O'rta"),
	ADVANCED: t('Murakkab'),
} as const;

export const LOCALE_MAPPING = {
	en: 'en-US',
	ru: 'ru-RU',
	uz: 'uz-UZ',
} as const;

export const intervalOptions = (t: TFunction) => {
	return [
		{
			value: ExtendedBillingInterval.MONTH,
			label: t('Oylik'),
		},
		{
			value: ExtendedBillingInterval.YEAR,
			label: t('Yillik'),
		},
		{
			value: ExtendedBillingInterval.WEEK,
			label: t('Haftalik'),
		},
		{
			value: ExtendedBillingInterval.DAY,
			label: t('Kunlik'),
		},
		{
			value: ExtendedBillingInterval.CUSTOM,
			label: t('Boshqa'),
		},
	];
};

export const leadStatusOptions = (t: TFunction) => [
	{ label: t('Biriktirilgan'), value: LeadStatusEnum.ASSIGNED },
	{ label: t('Biriktirilmagan'), value: LeadStatusEnum.NOT_ASSIGNED },
];
