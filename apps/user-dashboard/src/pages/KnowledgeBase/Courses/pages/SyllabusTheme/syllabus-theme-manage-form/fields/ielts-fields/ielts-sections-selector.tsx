import {
	CreateHomeworkDtoIeltsTestScope,
	type TestEntityTestType,
	useTestControllerFindOne,
	type TestSectionEntity,
} from '@esm-front/shared';
import {
	Badge,
	Checkbox,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import { BookOpen, Headphones, MessageSquare, PenLine } from 'lucide-react';
import { type FC, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TSyllabusFormValuesSchema } from '../../schema';

const SKILL_CONFIG: Record<
	string,
	{
		icon: typeof Headphones;
		color: string;
		bg: string;
		border: string;
		label: string;
	}
> = {
	LISTENING: {
		icon: Headphones,
		color: 'text-sky-600 dark:text-sky-400',
		bg: 'bg-sky-50 dark:bg-sky-950/30',
		border: 'border-sky-200/60 dark:border-sky-800/40',
		label: 'Listening',
	},
	READING: {
		icon: BookOpen,
		color: 'text-emerald-600 dark:text-emerald-400',
		bg: 'bg-emerald-50 dark:bg-emerald-950/30',
		border: 'border-emerald-200/60 dark:border-emerald-800/40',
		label: 'Reading',
	},
	WRITING: {
		icon: PenLine,
		color: 'text-amber-600 dark:text-amber-400',
		bg: 'bg-amber-50 dark:bg-amber-950/30',
		border: 'border-amber-200/60 dark:border-amber-800/40',
		label: 'Writing',
	},
	SPEAKING: {
		icon: MessageSquare,
		color: 'text-violet-600 dark:text-violet-400',
		bg: 'bg-violet-50 dark:bg-violet-950/30',
		border: 'border-violet-200/60 dark:border-violet-800/40',
		label: 'Speaking',
	},
};

interface Props {
	readonly themeIndex: number;
	readonly homeworkIndex: number;
	readonly testType?: TestEntityTestType;
}

export const IELTSSectionsSelector: FC<Props> = ({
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

	const testId = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.test_id`,
	});

	const selectedSectionIds = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
		defaultValue: [],
	});

	const selectedSkills = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
		defaultValue: [],
	});

	// Fetch test details to get sections
	const { data: testData } = useTestControllerFindOne(testId as string, {
		query: {
			enabled: !!testId && !!ieltsTestScope,
		},
	});

	const allSections = testData?.sections || [];

	// Filter sections by selected skills
	const sections =
		selectedSkills && selectedSkills.length > 0
			? allSections.filter(
					(section: TestSectionEntity) =>
						section.skill_type &&
						(selectedSkills as string[]).includes(section.skill_type as string),
				)
			: allSections;

	// Group sections by skill type (must be before early returns)
	const groupedSections = useMemo(() => {
		const groups: Record<string, TestSectionEntity[]> = {};
		for (const section of sections) {
			const skill = section.skill_type || 'OTHER';
			if (!groups[skill]) groups[skill] = [];
			groups[skill].push(section);
		}
		return groups;
	}, [sections]);

	// Show only for IELTS tests
	if (!ieltsTestScope || testType !== 'IELTS_ACADEMIC') {
		return null;
	}

	// Determine if sections are readonly
	const isReadonly =
		ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST ||
		ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS;

	const getQuestionCount = (section: TestSectionEntity): number => {
		if (section.total_questions) return section.total_questions;
		return (
			section.question_groups?.reduce(
				(sum, group) => sum + (group.questions?.length ?? 0),
				0,
			) ?? 0
		);
	};

	const recalculateTotals = (newSectionIds: string[]) => {
		if (allSections.length === 0) return;

		const selected = allSections.filter((s: TestSectionEntity) =>
			newSectionIds.includes(s.id),
		);

		const totalQuestions = selected.reduce(
			(sum: number, section: TestSectionEntity) => sum + getQuestionCount(section),
			0,
		);
		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.test_count`,
			totalQuestions,
		);
		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}._max_test_count`,
			totalQuestions,
		);

		const totalDuration = selected.reduce(
			(sum: number, section: TestSectionEntity) =>
				sum + (section.time_limit_minutes ?? 0),
			0,
		);
		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.test_duration`,
			totalDuration,
		);
	};

	const handleSectionToggle = (sectionId: string) => {
		if (isReadonly) return;

		const currentSections = selectedSectionIds || [];
		const newSections = currentSections.includes(sectionId)
			? currentSections.filter((s) => s !== sectionId)
			: [...currentSections, sectionId];

		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
			newSections,
		);
		recalculateTotals(newSections);
	};

	const handleToggleAllForSkill = (skillSections: TestSectionEntity[]) => {
		if (isReadonly) return;

		const currentSections = selectedSectionIds || [];
		const skillSectionIds = skillSections.map((s) => s.id);
		const allSelected = skillSectionIds.every((id) =>
			currentSections.includes(id),
		);

		const newSections = allSelected
			? currentSections.filter((id) => !skillSectionIds.includes(id))
			: [
					...currentSections,
					...skillSectionIds.filter((id) => !currentSections.includes(id)),
				];

		setValue(
			`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
			newSections,
		);
		recalculateTotals(newSections);
	};

	if (!testId) {
		return (
			<div className="text-sm text-muted-foreground p-3 border rounded-lg">
				{t('Avval testni tanlang')}
			</div>
		);
	}

	if (!selectedSkills || selectedSkills.length === 0) {
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS) {
			return (
				<div className="text-sm text-muted-foreground p-3 border border-dashed rounded-lg">
					{t('Avval koʻnikmalarni tanlang (yuqorida)')}
				</div>
			);
		}
		return null;
	}

	if (!sections || sections.length === 0) {
		return (
			<div className="text-sm text-muted-foreground p-3 border rounded-lg">
				{t('Tanlangan koʻnikmalar uchun boʻlimlar topilmadi')}
			</div>
		);
	}

	const getLabel = () => {
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST) {
			return t('Tanlangan boʻlimlar (Avtomatik)');
		}
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS) {
			return t('Tanlangan boʻlimlar (Avtomatik)');
		}
		return t('2. Boʻlimlarni tanlang (Ikkinchi qadam)');
	};

	const getHint = () => {
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST) {
			return t('Toʻliq test rejimida barcha boʻlimlar avtomatik tanlanadi');
		}
		if (ieltsTestScope === CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS) {
			return t(
				'Tanlangan koʻnikmalarga tegishli barcha boʻlimlar avtomatik tanlanadi',
			);
		}
		return t('Faqat tanlangan koʻnikmalarga tegishli boʻlimlar koʻrsatiladi');
	};

	// Count selected per skill
	const selectedCountForSkill = (skillSections: TestSectionEntity[]) =>
		skillSections.filter((s) => selectedSectionIds?.includes(s.id)).length;

	return (
		<FormField
			control={control}
			name={`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`}
			render={() => (
				<FormItem className="space-y-2">
					<FormLabel isRequired>{getLabel()}</FormLabel>
					<p className="text-xs text-muted-foreground">{getHint()}</p>

					<div
						className={`space-y-3 max-h-80 overflow-y-auto ${isReadonly ? 'opacity-75' : ''}`}
					>
						{Object.entries(groupedSections).map(([skill, skillSections]) => {
							const config = SKILL_CONFIG[skill] || {
								icon: BookOpen,
								color: 'text-muted-foreground',
								bg: 'bg-muted/30',
								border: 'border-border',
								label: skill,
							};
							const SkillIcon = config.icon;
							const selectedCount = selectedCountForSkill(skillSections);
							const allSkillSelected = selectedCount === skillSections.length;
							const someSelected = selectedCount > 0 && !allSkillSelected;

							return (
								<div
									key={skill}
									className={`rounded-xl border ${config.border} overflow-hidden`}
								>
									{/* Skill header */}
									<div
										className={`flex items-center justify-between ${config.bg} px-3 py-2`}
									>
										<div className="flex items-center gap-2">
											{!isReadonly && (
												<Checkbox
													checked={
														allSkillSelected ? true : someSelected ? 'indeterminate' : false
													}
													onCheckedChange={() => handleToggleAllForSkill(skillSections)}
													disabled={isReadonly}
													className="mr-0.5"
												/>
											)}
											<SkillIcon className={`h-3.5 w-3.5 ${config.color}`} />
											<span
												className={`text-xs font-semibold uppercase tracking-wide ${config.color}`}
											>
												{config.label}
											</span>
										</div>
										<Badge
											variant="outline"
											className={`text-[10px] px-1.5 py-0 ${config.color} border-current/20`}
										>
											{selectedCount}/{skillSections.length}
										</Badge>
									</div>

									{/* Sections list */}
									<div className="divide-y divide-border/40">
										{skillSections.map((section: TestSectionEntity) => {
											const questionCount = getQuestionCount(section);
											const isChecked = selectedSectionIds?.includes(section.id) || false;

											return (
												<div
													key={section.id}
													className={`flex items-start gap-2.5 px-3 py-2.5 transition-colors ${
														!isReadonly ? 'hover:bg-muted/30 cursor-pointer' : ''
													} ${isChecked && !isReadonly ? 'bg-primary/[0.03]' : ''}`}
												>
													<Checkbox
														id={`section-${themeIndex}-${homeworkIndex}-${section.id}`}
														checked={isChecked}
														onCheckedChange={() => handleSectionToggle(section.id)}
														disabled={isReadonly}
														className="mt-0.5"
													/>
													<div className="flex-1 min-w-0">
														<div className="text-sm font-medium leading-tight">
															{section.title}
														</div>
														<div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
															<span>
																{t('Qism')} {section.part_number}
															</span>
															<span className="text-border">·</span>
															<span>
																{questionCount} {t('savol')}
															</span>
															{section.time_limit_minutes && (
																<>
																	<span className="text-border">·</span>
																	<span>
																		{section.time_limit_minutes} {t('daqiqa')}
																	</span>
																</>
															)}
														</div>
													</div>
												</div>
											);
										})}
									</div>
								</div>
							);
						})}
					</div>

					{(!selectedSectionIds || selectedSectionIds.length === 0) &&
						!isReadonly && (
							<p className="text-sm text-destructive">
								{t('Kamida bitta boʻlimni tanlang')}
							</p>
						)}
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
