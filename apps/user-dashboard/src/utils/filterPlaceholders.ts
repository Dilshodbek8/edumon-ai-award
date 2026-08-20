import { SmsTemplatePlaceholders } from '@esm-front/shared';
import { t } from 'i18next';

const ExtendedPlaceholders = {
	...SmsTemplatePlaceholders,
} as const;

function getPlaceholderLabels() {
	const placeholderLabels: Record<keyof typeof ExtendedPlaceholders, string> = {
		GENERAL_EC: t("O'quv markazlari"),
		GENERAL_DATE: t('Hozirgi vaqt'),
		STUDENT_NAME: t('Talaba ismi'),
		STUDENT_DEBT: t('Talabaning qarzdorligi'),
		STUDENT_BALANCE: t('Talaba balansi'),
		GROUP_NAME: t('Guruh nomi'),
		GROUP_PRICE: t('Kurs narxi'),
		GROUP_TEACHER: t("O'qituvchi ismi"),
		GROUP_ROOM: t('Guruh xonasi'),
		GROUP_LESSON_DAYS: t('Guruh dars kunlari'),
		GROUP_LESSON_TIMES: t('Guruh dars vaqtlari'),
		GROUP_COURSE_NAME: t("Talaba o'qiyotgan guruh kurs nomi"),
		LEAD_NAME: t('Mijoz ismi'),
		STAFF_NAME: t('Xodim ismi'),
		PAYMENT_AMOUNT: t("To'lov summasi"),
	};

	return placeholderLabels;
}

type PlaceholderItem = {
	value: string;
	label: string;
};

export default function filterPlaceholders(filter?: string): PlaceholderItem[] {
	const result: PlaceholderItem[] = [];
	const placeholderLabels = getPlaceholderLabels();

	// Always include GENERAL placeholders
	const generalPlaceholders = [
		ExtendedPlaceholders.GENERAL_EC,
		ExtendedPlaceholders.GENERAL_DATE,
	];

	generalPlaceholders.forEach((value) => {
		const key = Object.keys(ExtendedPlaceholders).find(
			(k) =>
				ExtendedPlaceholders[k as keyof typeof ExtendedPlaceholders] === value,
		) as keyof typeof ExtendedPlaceholders;

		result.push({
			value,
			label: placeholderLabels[key],
		});
	});

	if (!filter) {
		// Return all placeholders if no filter
		for (const key in ExtendedPlaceholders) {
			const placeholderKey = key as keyof typeof ExtendedPlaceholders;
			const value = ExtendedPlaceholders[placeholderKey];
			// Avoid duplicates of general placeholders
			if (
				!generalPlaceholders.includes(value as (typeof generalPlaceholders)[number])
			) {
				result.push({
					value,
					label: placeholderLabels[placeholderKey],
				});
			}
		}
		return result;
	}

	const filterUpper = filter.toUpperCase();
	const filterPrefix = `${filterUpper}_`;

	for (const key in ExtendedPlaceholders) {
		const placeholderKey = key as keyof typeof ExtendedPlaceholders;
		const value = ExtendedPlaceholders[placeholderKey];

		// Skip general placeholders as they're already included
		if (
			generalPlaceholders.includes(value as (typeof generalPlaceholders)[number])
		)
			continue;

		if (value.startsWith(filterPrefix)) {
			result.push({
				value,
				label: placeholderLabels[placeholderKey],
			});
		}
	}

	return result;
}
