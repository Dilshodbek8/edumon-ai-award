import {
	CreateHomeworkDtoIeltsTestScope,
	CreateHomeworkDtoSelectedSkillsItem,
	type TestEntityTestType,
	useTestControllerFindOne,
	type TestSectionEntity,
} from '@esm-front/shared';
import {
	Checkbox,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TSyllabusFormValuesSchema } from '../../schema';

interface Props {
	readonly themeIndex: number;
	readonly homeworkIndex: number;
	readonly testType?: TestEntityTestType;
}

const SKILLS_OPTIONS = [
	{
		value: CreateHomeworkDtoSelectedSkillsItem.LISTENING,
		labelKey: 'Listening (Tinglash)',
	},
	{
		value: CreateHomeworkDtoSelectedSkillsItem.READING,
		labelKey: "Reading (O'qish)",
	},
	{
		value: CreateHomeworkDtoSelectedSkillsItem.WRITING,
		labelKey: 'Writing (Yozish)',
	},
	{
		value: CreateHomeworkDtoSelectedSkillsItem.SPEAKING,
		labelKey: 'Speaking (Gapirish)',
	},
];

export const IELTSSkillsSelector: FC<Props> = ({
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

	const selectedSkills = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
		defaultValue: [],
	});

	const testId = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.test_id`,
	});

	const currentSectionIds = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
		defaultValue: [],
	});

	// Fetch test details to get sections for auto-selection
	const { data: testData } = useTestControllerFindOne(testId as string, {
		query: {
			enabled:
				!!testId &&
				(ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS ||
					ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS),
		},
	});

	// Auto-select all sections for selected skills when in SELECTED_SKILLS mode
	useEffect(() => {
		if (
			ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS &&
			selectedSkills &&
			selectedSkills.length > 0 &&
			testData?.sections
		) {
			const selectedSections = testData.sections.filter(
				(section: TestSectionEntity) =>
					section.skill_type && selectedSkills.includes(section.skill_type as any),
			);

			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
				selectedSections.map((s: TestSectionEntity) => s.id),
			);

			// Update test_count based on selected sections
			const totalQuestions = selectedSections.reduce(
				(sum: number, section: TestSectionEntity) => {
					if (section.total_questions) return sum + section.total_questions;
					return (
						sum +
						(section.question_groups?.reduce(
							(gSum, group) => gSum + (group.questions?.length ?? 0),
							0,
						) ?? 0)
					);
				},
				0,
			);
			if (totalQuestions > 0) {
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.test_count`,
					totalQuestions,
				);
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}._max_test_count`,
					totalQuestions,
				);
			}

			// Update test_duration based on selected sections
			const totalDuration = selectedSections.reduce(
				(sum: number, section: TestSectionEntity) =>
					sum + (section.time_limit_minutes ?? 0),
				0,
			);
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.test_duration`,
				totalDuration,
			);
		}
	}, [
		selectedSkills,
		testData,
		ieltsTestScope,
		setValue,
		themeIndex,
		homeworkIndex,
	]);

	// Show only for IELTS tests
	if (!ieltsTestScope || testType !== 'IELTS_ACADEMIC') {
		return null;
	}

	// Determine if skills are readonly
	const isReadonly =
		ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST;

	const handleSkillToggle = (skill: CreateHomeworkDtoSelectedSkillsItem) => {
		// Don't allow changes in FULL_TEST mode
		if (isReadonly) return;

		const currentSkills = selectedSkills || [];
		const newSkills = currentSkills.includes(skill)
			? currentSkills.filter((s) => s !== skill)
			: [...currentSkills, skill];

		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
			newSkills,
		);

		// When in SELECTED_SECTIONS mode, remove sections of deselected skill only
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS) {
			const isRemoving = currentSkills.includes(skill);

			if (isRemoving && testData?.sections) {
				// Remove only sections belonging to the deselected skill
				const sectionIdsToRemove = new Set(
					testData.sections
						.filter((s: TestSectionEntity) => s.skill_type === (skill as string))
						.map((s: TestSectionEntity) => s.id),
				);
				const filtered = (currentSectionIds || []).filter(
					(id) => !sectionIdsToRemove.has(id),
				);
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
					filtered,
				);
			} else {
				// Adding a skill — keep existing sections
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
					currentSectionIds,
				);
			}
		}
	};

	return (
		<FormField
			control={control}
			name={`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`}
			render={() => (
				<FormItem className="space-y-2">
					<FormLabel isRequired>
						{ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST
							? t('Tanlangan koʻnikmalar (Avtomatik)')
							: ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS
								? t('1. Koʻnikmalarni tanlang (Birinchi qadam)')
								: t('Koʻnikmalarni tanlang')}
					</FormLabel>
					{isReadonly && (
						<p className="text-xs text-muted-foreground">
							{t('Toʻliq test rejimida barcha koʻnikmalar avtomatik tanlanadi')}
						</p>
					)}
					<div
						className={`space-y-2 border rounded-lg p-3 ${isReadonly ? 'bg-muted/30' : ''}`}
					>
						{SKILLS_OPTIONS.map((skill) => (
							<div key={skill.value} className="flex items-center space-x-2">
								<Checkbox
									id={`skill-${themeIndex}-${homeworkIndex}-${skill.value}`}
									checked={selectedSkills?.includes(skill.value) || false}
									onCheckedChange={() => handleSkillToggle(skill.value)}
									disabled={isReadonly}
								/>
								<label
									htmlFor={`skill-${themeIndex}-${homeworkIndex}-${skill.value}`}
									className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${isReadonly ? 'cursor-default' : 'cursor-pointer'}`}
								>
									{t(skill.labelKey)}
								</label>
							</div>
						))}
					</div>
					{(!selectedSkills || selectedSkills.length === 0) && (
						<p className="text-sm text-destructive">
							{t('Kamida bitta koʻnikmani tanlang')}
						</p>
					)}
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
