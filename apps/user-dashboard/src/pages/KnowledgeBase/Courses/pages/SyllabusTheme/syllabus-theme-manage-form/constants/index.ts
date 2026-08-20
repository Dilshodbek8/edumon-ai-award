import { HomeworkType } from '@esm-front/shared';
import type { TFunction } from 'i18next';

export const defaultThemeObj = {
	themes: [
		{
			name: undefined,
			with_homework: true,
			homeworks: [
				{
					type: HomeworkType.TEXT,
					description: undefined,
					file_id: undefined,
					file_url: undefined,
					test_id: undefined,
					test_count: undefined,
					test_duration: undefined,
					max_score: 100,
					submission_type: HomeworkType.TEXT,
				},
			],
		},
	],
};

export const assignmentTypeSelector = (t: TFunction) => {
	return [
		{
			value: HomeworkType.TEXT,
			label: t("Matn ko'rinishida"),
		},
		{
			value: HomeworkType.FILE,
			label: t("Hujjat ko'rinishida"),
		},
		{
			value: HomeworkType.TEST,
			label: t("Test ko'rinishida"),
		},
		{
			value: HomeworkType.VOCABULARY,
			label: t("Lug'at so'zlari"),
		},
	];
};
