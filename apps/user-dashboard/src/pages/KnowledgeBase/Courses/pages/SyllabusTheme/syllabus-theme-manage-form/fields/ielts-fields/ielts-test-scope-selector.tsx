import {
	CreateHomeworkDtoIeltsTestScope,
	TestEntityTestType,
} from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TSyllabusFormValuesSchema } from '../../schema';

interface Props {
	readonly themeIndex: number;
	readonly homeworkIndex: number;
	readonly testType?: TestEntityTestType;
}

export const IELTSTestScopeSelector: FC<Props> = ({
	themeIndex,
	homeworkIndex,
	testType,
}) => {
	const { control, setValue } = useFormContext<TSyllabusFormValuesSchema>();
	const { t } = useTranslation();

	const ieltsTestScope = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.ielts_test_scope`,
	});

	// Only show for IELTS tests
	if (testType !== TestEntityTestType.IELTS_ACADEMIC) {
		return null;
	}

	const handleScopeChange = (value: CreateHomeworkDtoIeltsTestScope) => {
		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.ielts_test_scope`,
			value,
		);

		// Clear related fields when scope changes
		if (value === CreateHomeworkDtoIeltsTestScope.FULL_TEST) {
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
				[],
			);
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
				[],
			);
		} else if (value === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS) {
			// Only clear sections, keep skills selection
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
				[],
			);
		} else if (value === CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS) {
			// Clear both to start fresh - user will select skills first, then sections
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
				[],
			);
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
				[],
			);
		}
	};

	return (
		<FormField
			control={control}
			name={`themes.${themeIndex}.homeworks.${homeworkIndex}.ielts_test_scope`}
			render={({ field }) => (
				<FormItem className="space-y-1">
					<FormLabel isRequired>{t('IELTS Test qamrovi')}</FormLabel>
					<FormControl>
						<Select
							value={field.value || CreateHomeworkDtoIeltsTestScope.FULL_TEST}
							onValueChange={handleScopeChange}
						>
							<SelectTrigger>
								<SelectValue placeholder={t('Test qamrovini tanlang')} />
							</SelectTrigger>
							<SelectContent className="bg-background">
								<SelectItem value={CreateHomeworkDtoIeltsTestScope.FULL_TEST}>
									{t('Toʻliq test (Barcha 4 koʻnikma)')}
								</SelectItem>
								<SelectItem value={CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS}>
									{t('Tanlangan koʻnikmalar (Faqat koʻnikma)')}
								</SelectItem>
								<SelectItem value={CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS}>
									{t(
										'Koʻnikma va boʻlimlar (Koʻnikma tanlab, keyin boʻlimlarini tanlang)',
									)}
								</SelectItem>
							</SelectContent>
						</Select>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
