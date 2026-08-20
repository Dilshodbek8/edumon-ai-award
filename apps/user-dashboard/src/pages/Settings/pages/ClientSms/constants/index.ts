import {
	ClientAutoSmsTemplatesType,
	SmsTemplatePlaceholders,
	SmsTemplateType,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';

export function clientSmsTemplates(t: TFunction) {
	const options = [
		{
			label: t("Oldindan to'lov haqida xabarnoma"),
			value: ClientAutoSmsTemplatesType.PAYMENT_ALERT_BEFORE_DEBT,
		},
		{
			label: t("To'lov amalga oshirildi"),
			value: ClientAutoSmsTemplatesType.PAYMENT_SUCCESS,
		},
		{
			label: t('Balans yetarli emas'),
			value: ClientAutoSmsTemplatesType.BALANCE_IS_NOT_ENOUGH,
		},
		{
			label: t("Talaba guruhga qo'shildi"),
			value: ClientAutoSmsTemplatesType.STUDENT_IS_ADDED_TO_GROUP,
		},
		{
			label: t("Talaba tug'ilgan kuni"),
			value: ClientAutoSmsTemplatesType.STUDENT_BIRTHDAY,
		},
		{
			label: t('Talaba darsda ishtirok etmadi'),
			value: ClientAutoSmsTemplatesType.STUDENT_NOT_PARTICIPATED_TO_LESSON,
		},
		{
			label: t('Dinamik'),
			value: ClientAutoSmsTemplatesType.DYNAMIC,
		},
	];

	return options;
}
export const smsPlaceholders = (t: TFunction) => [
	{
		label: t('Talaba ismi'),
		value: SmsTemplatePlaceholders.STUDENT_NAME,
	},
	{
		label: t('Talaba balansi'),
		value: SmsTemplatePlaceholders.STUDENT_BALANCE,
	},
	{
		label: t('Talabaning qarzdorligi'),
		value: SmsTemplatePlaceholders.STUDENT_DEBT,
	},
	{
		label: t("Talaba o'qiyotgan guruh kurs nomi"),
		value: SmsTemplatePlaceholders.GROUP_COURSE_NAME,
	},

	{
		label: t('Mijoz ismi'),
		value: SmsTemplatePlaceholders.LEAD_NAME,
	},

	{
		label: t('Xodim ismi'),
		value: SmsTemplatePlaceholders.STAFF_NAME,
	},
	{
		label: t("O'qituvchi ismi"),
		value: SmsTemplatePlaceholders.GROUP_TEACHER,
	},

	{
		label: t('Guruh nomi'),
		value: SmsTemplatePlaceholders.GROUP_NAME,
	},
	{
		label: t('Guruh xonasi'),
		value: SmsTemplatePlaceholders.GROUP_ROOM,
	},
	{
		label: t('Guruh dars kunlari'),
		value: SmsTemplatePlaceholders.GROUP_LESSON_DAYS,
	},
	{
		label: t('Guruh dars vaqtlari'),
		value: SmsTemplatePlaceholders.GROUP_LESSON_TIMES,
	},
	{
		label: t('Hozirgi vaqt'),
		value: SmsTemplatePlaceholders.GENERAL_DATE,
	},
	{
		label: t("O'quv markazlari"),
		value: SmsTemplatePlaceholders.GENERAL_EC,
	},

	{
		label: t('Kurs narxi'),
		value: SmsTemplatePlaceholders.GROUP_PRICE,
	},
	{
		label: t("To'lov summasi"),
		value: SmsTemplatePlaceholders.PAYMENT_AMOUNT,
	},
];

export const smsTemplateTypes = (t: TFunction) => {
	return [
		{
			label: t('Guruh'),
			value: SmsTemplateType.GROUP,
		},
		{
			label: t('Talaba'),
			value: SmsTemplateType.STUDENT,
		},
		{
			label: t('Xodim'),
			value: SmsTemplateType.STAFF,
		},
		{
			label: t('Mijoz'),
			value: SmsTemplateType.LEAD,
		},
	];
};
